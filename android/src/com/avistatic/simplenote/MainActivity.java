package com.avistatic.simplenote;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

public class MainActivity extends Activity {
    private static final int EXPORT_BACKUP_REQUEST = 1;
    private static final int IMPORT_BACKUP_REQUEST = 2;
    private static final int MAX_BACKUP_SIZE = 10 * 1024 * 1024;

    private WebView webView;
    private boolean backCheckPending;
    private String pendingBackup;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        webView = new WebView(this);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(false);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        webView.setWebViewClient(new WebViewClient());
        webView.addJavascriptInterface(new BackupBridge(), "AndroidBackup");
        setContentView(webView);
        webView.loadUrl("file:///android_asset/www/index.html");
    }

    public class BackupBridge {
        @JavascriptInterface
        public void saveBackup(String contents) {
            runOnUiThread(() -> {
                pendingBackup = contents;
                Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType("application/json");
                intent.putExtra(Intent.EXTRA_TITLE, "simplenote-backup.json");
                launchDocumentPicker(intent, EXPORT_BACKUP_REQUEST);
            });
        }

        @JavascriptInterface
        public void restoreBackup() {
            runOnUiThread(() -> {
                Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType("application/json");
                launchDocumentPicker(intent, IMPORT_BACKUP_REQUEST);
            });
        }
    }

    private void launchDocumentPicker(Intent intent, int requestCode) {
        try {
            startActivityForResult(intent, requestCode);
        } catch (ActivityNotFoundException error) {
            pendingBackup = null;
            notifyBackupResult(false, "No file picker is available on this device.");
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode != EXPORT_BACKUP_REQUEST && requestCode != IMPORT_BACKUP_REQUEST) return;
        if (resultCode != RESULT_OK || data == null || data.getData() == null) {
            pendingBackup = null;
            notifyBackupResult(false, "Backup operation canceled.");
            return;
        }

        Uri uri = data.getData();
        if (requestCode == EXPORT_BACKUP_REQUEST) {
            writeBackup(uri);
        } else {
            readBackup(uri);
        }
    }

    private void writeBackup(Uri uri) {
        if (pendingBackup == null) {
            notifyBackupResult(false, "Backup data is no longer available. Please export again.");
            return;
        }
        try (OutputStream output = getContentResolver().openOutputStream(uri)) {
            if (output == null) throw new IOException("Unable to open the selected file.");
            output.write(pendingBackup.getBytes(StandardCharsets.UTF_8));
            pendingBackup = null;
            notifyBackupResult(true, "Backup saved.");
        } catch (IOException error) {
            pendingBackup = null;
            notifyBackupResult(false, "Backup failed: " + error.getMessage());
        }
    }

    private void readBackup(Uri uri) {
        try (InputStream input = getContentResolver().openInputStream(uri);
             ByteArrayOutputStream output = new ByteArrayOutputStream()) {
            if (input == null) throw new IOException("Unable to read the selected file.");
            byte[] buffer = new byte[8192];
            int total = 0;
            int count;
            while ((count = input.read(buffer)) != -1) {
                total += count;
                if (total > MAX_BACKUP_SIZE) throw new IOException("Backup file is too large.");
                output.write(buffer, 0, count);
            }
            String contents = new String(output.toByteArray(), StandardCharsets.UTF_8);
            webView.evaluateJavascript(
                    "window.restoreNotesFromBackup(" + JSONObject.quote(contents) + ")", null);
        } catch (IOException error) {
            notifyBackupResult(false, "Restore failed: " + error.getMessage());
        }
    }

    private void notifyBackupResult(boolean success, String message) {
        webView.evaluateJavascript(
                "window.onBackupResult(" + success + "," + JSONObject.quote(message) + ")", null);
    }

    @Override
    public void onBackPressed() {
        if (webView == null || backCheckPending) return;
        backCheckPending = true;
        webView.evaluateJavascript(
                "window.handleAndroidBack ? window.handleAndroidBack() : false",
                new ValueCallback<String>() {
                    @Override
                    public void onReceiveValue(String result) {
                        backCheckPending = false;
                        if (!"true".equals(result)) finish();
                    }
                });
    }
}
