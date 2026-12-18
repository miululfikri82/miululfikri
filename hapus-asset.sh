#!/bin/bash
# Jalankan di folder proyek (yang berisi folder assets), SETELAH semua foto galeri & guru
# berhasil dipindahkan ke Google Drive lewat Admin Panel.
# Menghapus file di daftar-asset-aman-dihapus.txt dari Git (hilang dari hosting setelah push).
xargs -d '\n' -a daftar-asset-aman-dihapus.txt git rm -q --ignore-unmatch
echo "Selesai. Sekarang: git commit -m 'hapus asset yang sudah dipindah ke Google Drive' && git push"
