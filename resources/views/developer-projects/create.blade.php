<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>ثبت پروژه جدید | HamrahTech</title>
    <style>
        * { box-sizing: border-box; }
        body {
            margin: 0;
            padding: 30px 15px;
            font-family: Tahoma, Arial, sans-serif;
            background: #f3f5f9;
            color: #1e293b;
        }
        .container {
            max-width: 850px;
            margin: auto;
            background: white;
            padding: 30px;
            border-radius: 14px;
            box-shadow: 0 5px 25px #0000000c;
        }
        h2 { margin-top: 0; color: #1d4ed8; }
        .field { margin-bottom: 20px; }
        label { display: block; margin-bottom: 8px; font-weight: bold; }
        input, textarea, select {
            width: 100%;
            padding: 12px;
            border: 1px solid #dbe1ea;
            border-radius: 8px;
            font: inherit;
        }
        textarea { min-height: 130px; resize: vertical; }
        input:focus, textarea:focus, select:focus {
            outline: 2px solid #93c5fd;
            border-color: #2563eb;
        }
        .btn {
            display: inline-block;
            padding: 12px 22px;
            border: 0;
            border-radius: 8px;
            background: #2563eb;
            color: white;
            font: inherit;
            text-decoration: none;
            cursor: pointer;
        }
        .back { background: #64748b; }
        .error { color: #dc2626; font-size: 13px; margin-top: 5px; }
        .required { color: #dc2626; }
        .actions { display: flex; gap: 10px; }
    </style>
</head>
<body>

<div class="container">

    <h2>ثبت پروژه جدید</h2>
    <p>اطلاعات پروژه خود را وارد کنید.</p>

    @if ($errors->any())
        <div style="background:#fee2e2;padding:15px;border-radius:8px;margin-bottom:20px;color:#991b1b;">
            لطفاً خطاهای فرم را اصلاح کنید.
        </div>
    @endif

    <form action="{{ route('developer-projects.store') }}"
          method="POST"
          enctype="multipart/form-data">

        @csrf

        <div class="field">
            <label>عنوان پروژه <span class="required">*</span></label>
            <input type="text" name="title"
                   value="{{ old('title') }}"
                   required>
            @error('title') <div class="error">{{ $message }}</div> @enderror
        </div>

        <div class="field">
            <label>توضیحات پروژه <span class="required">*</span></label>
            <textarea name="description" required>{{ old('description') }}</textarea>
            @error('description') <div class="error">{{ $message }}</div> @enderror
        </div>

        <div class="field">
            <label>تصویر پروژه</label>
            <input type="file" name="image" accept=".jpg,.jpeg,.png,.webp">
            @error('image') <div class="error">{{ $message }}</div> @enderror
        </div>

        <div class="field">
            <label>لینک GitHub</label>
            <input type="url" name="github_url"
                   value="{{ old('github_url') }}"
                   placeholder="https://github.com/username/project">
            @error('github_url') <div class="error">{{ $message }}</div> @enderror
        </div>

        <div class="field">
            <label>لینک نسخه آنلاین پروژه</label>
            <input type="url" name="live_url"
                   value="{{ old('live_url') }}"
                   placeholder="https://example.com">
            @error('live_url') <div class="error">{{ $message }}</div> @enderror
        </div>

        <div class="field">
            <label>تکنولوژی‌های استفاده‌شده</label>

            @foreach(old('technologies', ['']) as $technology)
                <input type="text"
                       name="technologies[]"
                       value="{{ $technology }}"
                       placeholder="مثلاً Laravel"
                       style="margin-bottom:10px;">
            @endforeach

            @error('technologies') <div class="error">{{ $message }}</div> @enderror
            @error('technologies.*') <div class="error">{{ $message }}</div> @enderror
        </div>

        <div class="field">
            <label>وضعیت پروژه</label>
            <select name="status" required>
                <option value="draft" {{ old('status', 'draft') == 'draft' ? 'selected' : '' }}>
                    پیش‌نویس
                </option>
                <option value="published" {{ old('status') == 'published' ? 'selected' : '' }}>
                    منتشرشده
                </option>
            </select>
            @error('status') <div class="error">{{ $message }}</div> @enderror
        </div>

        <div class="actions">
            <button type="submit" class="btn">ثبت پروژه</button>
            <a href="{{ route('developer-projects.index') }}" class="btn back">بازگشت</a>
        </div>

    </form>
</div>

</body>
</html>
