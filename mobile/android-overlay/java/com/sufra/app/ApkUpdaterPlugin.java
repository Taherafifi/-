package com.sufra.app;

import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.content.pm.SigningInfo;
import android.net.Uri;
import android.os.Build;
import androidx.core.content.FileProvider;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;

/**
 * بينزّل ملف APK، ويتأكد إنه سليم قبل ما يفتح شاشة التثبيت:
 *  1) البصمة SHA-256 لازم تطابق اللي السيرفر ناشره.
 *  2) شهادة التوقيع جوه الملف لازم تكون نفس شهادة النسخة المتثبتة حالياً.
 * لو أي واحدة منهم مش مطابقة، الملف بيتمسح ومش بيتثبت خالص.
 */
@CapacitorPlugin(name = "ApkUpdater")
public class ApkUpdaterPlugin extends Plugin {

    private static final long MAX_BYTES = 80L * 1024L * 1024L;
    private static final long MIN_BYTES = 64L * 1024L;

    @PluginMethod
    public void downloadAndInstall(final PluginCall call) {
        final String url = call.getString("url");
        final String wantHash = call.getString("sha256");
        final String rawName = call.getString("fileName", "sufra-update.apk");
        if (url == null || wantHash == null || wantHash.trim().isEmpty()) {
            call.reject("BAD_ARGS");
            return;
        }
        final String name = rawName.replaceAll("[^A-Za-z0-9._-]", "_");
        new Thread(new Runnable() {
            @Override
            public void run() {
                final File out = new File(getContext().getCacheDir(), name);
                try {
                    download(url, out);
                    String got = sha256Of(out);
                    if (!got.equalsIgnoreCase(wantHash.trim())) {
                        deleteQuiet(out);
                        reject(call, "HASH_MISMATCH");
                        return;
                    }
                    if (!sameSignerAsInstalled(out)) {
                        deleteQuiet(out);
                        reject(call, "CERT_MISMATCH");
                        return;
                    }
                    final Uri uri = FileProvider.getUriForFile(
                            getContext(), getContext().getPackageName() + ".apkprovider", out);
                    getActivity().runOnUiThread(new Runnable() {
                        @Override
                        public void run() {
                            try {
                                Intent i = new Intent(Intent.ACTION_VIEW);
                                i.setDataAndType(uri, "application/vnd.android.package-archive");
                                i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                                getContext().startActivity(i);
                                JSObject r = new JSObject();
                                r.put("ok", true);
                                r.put("sha256", got);
                                call.resolve(r);
                            } catch (Exception e) {
                                reject(call, "NO_INSTALLER:" + e.getClass().getSimpleName());
                            }
                        }
                    });
                } catch (Exception e) {
                    deleteQuiet(out);
                    reject(call, e.getClass().getSimpleName() + ":" + String.valueOf(e.getMessage()));
                }
            }
        }).start();
    }

    /** النسخة الحالية زي ما أندرويد شايفها (مفيدة للتشخيص). */
    @PluginMethod
    public void info(PluginCall call) {
        JSObject r = new JSObject();
        try {
            PackageInfo pi = getContext().getPackageManager().getPackageInfo(getContext().getPackageName(), 0);
            r.put("versionName", pi.versionName);
            r.put("versionCode", Build.VERSION.SDK_INT >= 28 ? pi.getLongVersionCode() : pi.versionCode);
            byte[] d = signerDigest(pi);
            r.put("signerSha256", d == null ? "" : hex(d));
        } catch (Exception e) {
            call.reject(e.getClass().getSimpleName());
            return;
        }
        call.resolve(r);
    }

    private void reject(final PluginCall call, final String code) {
        getActivity().runOnUiThread(new Runnable() {
            @Override
            public void run() {
                call.reject(code);
            }
        });
    }

    private void download(String start, File out) throws Exception {
        String url = start;
        HttpURLConnection c = null;
        for (int hop = 0; hop < 6; hop++) {
            c = (HttpURLConnection) new URL(url).openConnection();
            c.setConnectTimeout(15000);
            c.setReadTimeout(60000);
            c.setInstanceFollowRedirects(false);
            c.setRequestProperty("User-Agent", "SufraUpdater");
            int code = c.getResponseCode();
            if (code >= 300 && code < 400 && c.getHeaderField("Location") != null) {
                url = c.getHeaderField("Location");
                c.disconnect();
                c = null;
                continue;
            }
            if (code != 200) {
                c.disconnect();
                throw new Exception("HTTP_" + code);
            }
            break;
        }
        if (c == null) throw new Exception("HTTP_REDIRECT_LOOP");
        long total = 0;
        InputStream in = null;
        FileOutputStream fo = null;
        try {
            in = c.getInputStream();
            fo = new FileOutputStream(out);
            byte[] buf = new byte[64 * 1024];
            int n;
            while ((n = in.read(buf)) > 0) {
                total += n;
                if (total > MAX_BYTES) throw new Exception("TOO_BIG");
                fo.write(buf, 0, n);
            }
        } finally {
            try { if (fo != null) fo.close(); } catch (Exception e) {}
            try { if (in != null) in.close(); } catch (Exception e) {}
            c.disconnect();
        }
        if (total < MIN_BYTES) throw new Exception("TOO_SMALL");
    }

    private String sha256Of(File f) throws Exception {
        MessageDigest md = MessageDigest.getInstance("SHA-256");
        InputStream in = new java.io.FileInputStream(f);
        try {
            byte[] buf = new byte[64 * 1024];
            int n;
            while ((n = in.read(buf)) > 0) md.update(buf, 0, n);
        } finally {
            try { in.close(); } catch (Exception e) {}
        }
        return hex(md.digest());
    }

    private boolean sameSignerAsInstalled(File apk) throws Exception {
        PackageManager pm = getContext().getPackageManager();
        int flags = Build.VERSION.SDK_INT >= 28 ? PackageManager.GET_SIGNING_CERTIFICATES : PackageManager.GET_SIGNATURES;
        PackageInfo mine = pm.getPackageInfo(getContext().getPackageName(), flags);
        byte[] a = signerDigest(mine);
        PackageInfo arch = pm.getPackageArchiveInfo(apk.getAbsolutePath(), flags);
        if (arch == null) throw new Exception("APK_UNREADABLE");
        byte[] b = signerDigest(arch);
        return a != null && b != null && MessageDigest.isEqual(a, b);
    }

    private byte[] signerDigest(PackageInfo pi) throws Exception {
        Signature[] sigs = null;
        if (Build.VERSION.SDK_INT >= 28) {
            SigningInfo si = pi.signingInfo;
            if (si != null) {
                sigs = si.hasMultipleSigners() ? si.getApkContentsSigners() : si.getSigningCertificateHistory();
            }
        } else {
            sigs = pi.signatures;
        }
        if (sigs == null || sigs.length == 0) return null;
        return MessageDigest.getInstance("SHA-256").digest(sigs[0].toByteArray());
    }

    private void deleteQuiet(File f) {
        try { if (f != null && f.exists()) f.delete(); } catch (Exception e) {}
    }

    private static String hex(byte[] b) {
        StringBuilder sb = new StringBuilder(b.length * 2);
        for (byte x : b) sb.append(String.format("%02X", x));
        return sb.toString();
    }
}
