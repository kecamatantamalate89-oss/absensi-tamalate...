/**
 * GOOGLE APPS SCRIPT BRIDGE - SIAGA ABSEN TAMALATE
 * 
 * Petunjuk Penggunaan:
 * 1. Buka Google Spreadsheet Anda: https://docs.google.com/spreadsheets/d/11jMY-mp448c0vAeC5EYxScQqIX9a5IdHvEM-Fj0HY5c/edit
 * 2. Klik Menu 'Extensions' -> 'Apps Script'.
 * 3. Hapus semua kode yang ada, lalu paste kode di bawah ini.
 * 4. Ganti 'URL_SPREADSHEET_ANDA' di bawah dengan link spreadsheet Anda jika diperlukan.
 * 5. Klik 'Deploy' -> 'New Deployment'.
 * 6. Pilih type 'Web App'.
 * 7. Set 'Execute as' ke 'Me'.
 * 8. Set 'Who has access' ke 'Anyone'.
 * 9. Klik 'Deploy', lalu copy 'Web App URL' yang muncul.
 * 10. Tempel 'Web App URL' tersebut di file .env aplikasi Anda sebagai GOOGLE_SCRIPT_URL.
 * 
 * CATATAN: Saat pertama kali menjalankan/deploy, Google akan meminta izin akses ke Spreadsheet dan Google Drive.
 */

// TEMPEL LINK URL SPREADSHEET ANDA DI SINI JIKA SCRIPT TIDAK TERHUBUNG OTOMATIS
var SPREADSHEET_URL = "https://docs.google.com/spreadsheets/d/11jMY-mp448c0vAeC5EYxScQqIX9a5IdHvEM-Fj0HY5c/edit";
// ID FOLDER DI GOOGLE DRIVE UNTUK MENYIMPAN FOTO (Berdasarkan link yang Anda berikan)
var FOLDER_ID = "1BKqjdTTzczS7UAJ2Hz0YHi66kUs3cRLU";

function doPost(e) {
  try {
    var ss = SPREADSHEET_URL ? SpreadsheetApp.openByUrl(SPREADSHEET_URL) : SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getActiveSheet();
    var data = JSON.parse(e.postData.contents);
    
    var photoUrl = "No Photo";
    
    // Proses Simpan Foto ke Google Drive
    if (data.photo && data.photo.includes("base64,")) {
      var folder;
      try {
        folder = DriveApp.getFolderById(FOLDER_ID);
      } catch (fErr) {
        // Jika ID tidak ditemukan, cari berdasarkan nama atau buat baru sebagai cadangan
        var folderName = "FOTO_ABSENSI_TAMALATE";
        var folders = DriveApp.getFoldersByName(folderName);
        if (folders.hasNext()) {
          folder = folders.next();
        } else {
          folder = DriveApp.createFolder(folderName);
        }
      }
      
      var contentType = data.photo.substring(5, data.photo.indexOf(';'));
      var bytes = Utilities.base64Decode(data.photo.split(',')[1]);
      var blob = Utilities.newBlob(bytes, contentType, "Absen_" + data.nip + "_" + new Date().getTime() + ".jpg");
      var file = folder.createFile(blob);
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      photoUrl = file.getUrl();
    }
    
    sheet.appendRow([
      Utilities.formatDate(new Date(), "GMT+8", "yyyy-MM-dd HH:mm:ss"),
      data.type,
      data.name,
      data.nip,
      data.location,
      data.coords,
      "https://www.google.com/maps?q=" + data.coords,
      photoUrl
    ]);
    
    return ContentService.createTextOutput(JSON.stringify({ "result": "success", "photoUrl": photoUrl }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ "result": "error", "message": err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
