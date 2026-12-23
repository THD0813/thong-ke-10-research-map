# Bản đồ Trực quan Nghiên cứu · Đề án Thống kê lớp 10

Trang web trực quan hóa tự động kho nghiên cứu Obsidian (`NGHIEN_CUU_DE_AN_NGUYEN_KHANH_LINH`) cho đề án thạc sĩ:
> **Dạy học theo dự án chủ đề Thống kê lớp 10 theo hướng phát triển năng lực sử dụng công cụ và phương tiện học toán**
> — Học viên: Nguyễn Khánh Linh · Trường ĐHSP Hà Nội 2 · GVHD: GS.TS. Trần Trung & TS. Phạm Thanh Tâm

## Cơ chế tự động đồng bộ
Mỗi khi Codex hoàn thành mốc nghiên cứu mới (`Q28, Q29...`) hoặc cập nhật bảng `Ma_tran_vXX.csv` trong Obsidian, chỉ cần chạy đúng 1 lệnh:

```bash
./sync_to_web.sh
```

Script đọc **read-only** toàn bộ kho Obsidian (không sửa file gốc, không tải lên file PDF bản quyền), xuất ra `data/vault.json` + `data/docs.json` và tự động cập nhật lên GitHub Pages qua GitHub Actions.

