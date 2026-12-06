
<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>ویرایش پروژه | HamrahTech</title>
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
        .actions { display: flex; gap: 10px; }
        .preview {
            width: 180px;
            max-height: 140px;
            object-fit: cover;
            border-radius: 8px;
            margin-bottom: 12px;
        }
    </style>
</head>
<body>

<div class="container">

    <h2>ویرایش پروژه</h2>
    <p>اطلاعات پروژه خود را ویرایش کنید.</p>

    <form action="{{ route('developer-projects.update', $developerProject) }}"
          method="POST"
          enctype="multipart/form-data">

        @csrf
        @method('PUT')

        <div class="field">
            <label>عنوان پروژه</label>
            <input type="text" name="title"
                   value="{{ old('title', $developerProject->title) }}"
                   required>
            @error('title') <div class="error">{{ $message }}</div> @enderror
        </div>

        <div class="field">
            <label>توضیحات</label>
            <textarea name="description" required>{{ old('description', $developerProject->description) }}</textarea>
            @error('description') <div class="error">{{ $message }}</div> @enderror
        </div>

        <div class="field">
            <label>تصویر فعلی</label>

            @if($developerProject->image)
                <img class="preview"
                     src="{{ asset('storage/' . $developerProject->image) }}"
                     alt="Project image">
            @else
                <p>تصویری ثبت نشده است.</p>
            @endif

            <label>انتخاب تصویر جدید</label>
            <input type="file" name="image" accept=".jpg,.jpeg,.png,.webp">
            @error('image') <div class="error">{{ $message }}</div> @enderror
        </div>

        <div class="field">
            <label>GitHub URL</label>
            <input type="url" name="github_url"
                   value="{{ old('github_url', $developerProject->github_url) }}">
            @error('github_url') <div class="error">{{ $message }}</div> @enderror
        </div>

        <div class="field">
            <label>Live URL</label>
            <input type="url" name="live_url"
                   value="{{ old('live_url', $developerProject->live_url) }}">
            @error('live_url') <div class="error">{{ $message }}</div> @enderror
        </div>

        <div class="field">
            <label>تکنولوژی‌ها</label>

            @php
                $technologies = old(
                    'technologies',
                    $developerProject->technologies ?? []
                );
            @endphp

            @forelse($technologies as $technology)
                <input type="text"
                       name="technologies[]"
                       value="{{ $technology }}"
                       style="margin-bottom:10px;">
            @empty
                <input type="text"
                       name="technologies[]"
                       placeholder="مثلاً Laravel">
            @endforelse

            @error('technologies.*') <div class="error">{{ $message }}</div> @enderror
        </div>

        <div class="field">
            <label>وضعیت پروژه</label>
            <select name="status" required>
                <option value="draft"
                    {{ old('status', $developerProject->status) == 'draft' ? 'selected' : '' }}>
                    پیش‌نویس
                </option>

                <option value="published"
                    {{ old('status', $developerProject->status) == 'published' ? 'selected' : '' }}>
                    منتشرشده
                </option>
            </select>
            @error('status') <div class="error">{{ $message }}</div> @enderror
        </div>

        <div class="actions">
            <button type="submit" class="btn">ذخیره تغییرات</button>
            <a href="{{ route('developer-projects.index') }}" class="btn back">بازگشت</a>
        </div>

    </form>
</div>

</body>
</html>
