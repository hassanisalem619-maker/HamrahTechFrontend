
<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>پروژه‌های من | HamrahTech</title>
    <style>
        * { box-sizing: border-box; }
        body {
            margin: 0;
            padding: 30px 15px;
            font-family: Tahoma, Arial, sans-serif;
            background: #f3f5f9;
            color: #1e293b;
        }
        .container { max-width: 1100px; margin: auto; }
        .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 15px;
            margin-bottom: 25px;
        }
        h2 { color: #1d4ed8; }
        .btn {
            display: inline-block;
            padding: 10px 16px;
            border: 0;
            border-radius: 8px;
            background: #2563eb;
            color: white;
            font: inherit;
            text-decoration: none;
            cursor: pointer;
        }
        .edit { background: #0d9488; }
        .delete { background: #dc2626; }
        .card {
            background: white;
            border-radius: 12px;
            padding: 20px;
            margin-bottom: 18px;
            box-shadow: 0 4px 18px #00000009;
        }
        .project-image {
            width: 100%;
            max-width: 250px;
            height: 160px;
            object-fit: cover;
            border-radius: 8px;
        }
        .status {
            display: inline-block;
            padding: 5px 10px;
            border-radius: 20px;
            font-size: 12px;
        }
        .published { background: #dcfce7; color: #166534; }
        .draft { background: #fef3c7; color: #92400e; }
        .actions { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 15px; }
        .success {
            background: #dcfce7;
            color: #166534;
            padding: 14px;
            border-radius: 8px;
            margin-bottom: 20px;
        }
        .empty {
            background: white;
            padding: 45px 20px;
            text-align: center;
            border-radius: 12px;
        }
        .pagination { margin-top: 20px; }
        form { display: inline; }
    </style>
</head>
<body>

<div class="container">

    <div class="header">
        <div>
            <h2>پروژه‌های من</h2>
            <p>مدیریت و مشاهده پروژه‌های ثبت‌شده شما</p>
        </div>

        <a href="{{ route('developer-projects.create') }}" class="btn">
            + ثبت پروژه جدید
        </a>
    </div>

    @if(session('success'))
        <div class="success">
            {{ session('success') }}
        </div>
    @endif

    @if($developerProjects->count() > 0)

        @foreach($developerProjects as $project)

            <div class="card">

                <div style="display:flex;gap:20px;flex-wrap:wrap;">

                    @if($project->image)
                        <img
                            src="{{ asset('storage/' . $project->image) }}"
                            alt="{{ $project->title }}"
                            class="project-image"
                        >
                    @endif

                    <div style="flex:1;min-width:220px;">

                        <h3>{{ $project->title }}</h3>

                        <p>{{ $project->description }}</p>

                        <p>
                            وضعیت:
                            @if($project->status === 'published')
                                <span class="status published">منتشرشده</span>
                            @else
                                <span class="status draft">پیش‌نویس</span>
                            @endif
                        </p>

                        @if($project->technologies)
                            <p>
                                تکنولوژی‌ها:
                                {{ implode('، ', $project->technologies) }}
                            </p>
                        @endif

                        @if($project->github_url)
                            <p>
                                <a href="{{ $project->github_url }}"
                                   target="_blank"
                                   rel="noopener noreferrer">
                                    مشاهده GitHub
                                </a>
                            </p>
                        @endif

                        @if($project->live_url)
                            <p>
                                <a href="{{ $project->live_url }}"
                                   target="_blank"
                                   rel="noopener noreferrer">
                                    مشاهده پروژه آنلاین
                                </a>
                            </p>
                        @endif

                        <small>
                            تاریخ ثبت:
                            {{ $project->created_at->format('Y-m-d') }}
                        </small>

                        <div class="actions">

                            <a href="{{ route('developer-projects.edit', $project) }}"
                               class="btn edit">
                                ویرایش
                            </a>

                            <form
                                action="{{ route('developer-projects.destroy', $project) }}"
                                method="POST"
                                onsubmit="return confirm('آیا از حذف این پروژه مطمئن هستید؟')">

                                @csrf
                                @method('DELETE')

                                <button type="submit" class="btn delete">
                                    حذف پروژه
                                </button>

                            </form>

                        </div>

                    </div>
                </div>

            </div>

        @endforeach

        <div class="pagination">
            {{ $developerProjects->links() }}
        </div>

    @else

        <div class="empty">
            <h3>هنوز پروژه‌ای ثبت نکرده‌اید.</h3>
            <p>اولین پروژه خود را در HamrahTech ثبت کنید.</p>

            <a href="{{ route('developer-projects.create') }}" class="btn">
                ثبت اولین پروژه
            </a>
        </div>

    @endif

</div>

</body>
</html>
