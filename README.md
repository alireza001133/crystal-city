# کریستال سیتی
## اجرا روی Railway
1. همه‌ی فایل‌ها را در ریشه‌ی ریپو بگذارید.
2. در railway.app: New Project → Deploy from GitHub repo.
3. یک Volume با مسیر /data بسازید و متغیر DB_PATH=/data/city.db را اضافه کنید (وگرنه با هر آپدیت اطلاعات پاک می‌شود).
4. Settings → Networking → Generate Domain.
## اجرا روی کامپیوتر
python server.py  → http://localhost:8080
