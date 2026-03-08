# Flight Information Display System (FIDS)

Website untuk menampilkan jadwal **keberangkatan** dan **kedatangan** pesawat dengan dua jenis akses:

- **Admin**: login untuk menambah dan menghapus jadwal.
- **User**: login untuk melihat informasi jadwal saja.

## Menjalankan

Cukup jalankan web statis:

```bash
python3 -m http.server 8000
```

Lalu buka `http://localhost:8000`.

## Akun demo

- Admin: `admin / admin123`
- User: `user / user123`

## Catatan

- Data jadwal disimpan di `localStorage` browser.
