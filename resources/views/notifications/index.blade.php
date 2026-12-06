
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Notifications | HamrahTech</title>

    <style>
        * {
            box-sizing: border-box;
        }

        body {
            margin: 0;
            padding: 0;
            font-family: Arial, sans-serif;
            background: #f1f5f9;
            color: #1e293b;
        }

        .container {
            max-width: 1000px;
            margin: 40px auto;
            padding: 25px;
        }

        .page-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 15px;
        }

        .page-header h1 {
            margin: 0 0 8px;
        }

        .page-header p {
            color: #64748b;
            margin: 0;
        }

        .btn {
            display: inline-block;
            padding: 10px 16px;
            border: none;
            border-radius: 6px;
            color: white;
            text-decoration: none;
            cursor: pointer;
            font-size: 14px;
        }

        .btn-blue {
            background: #2563eb;
        }

        .btn-gray {
            background: #64748b;
        }

        .btn-red {
            background: #dc2626;
        }

        .notification {
            padding: 20px;
            margin-bottom: 15px;
            border: 1px solid #ddd;
            border-left: 5px solid #2563eb;
            border-radius: 8px;
            background: #eff6ff;
        }

        .notification.read {
            border-left-color: #94a3b8;
            background: #ffffff;
        }

        .notification-header {
            display: flex;
            justify-content: space-between;
            flex-wrap: wrap;
            gap: 10px;
        }

        .unread-label {
            color: #2563eb;
            font-weight: bold;
        }

        .read-label {
            color: #64748b;
        }

        .notification-actions {
            display: flex;
            gap: 10px;
            flex-wrap: wrap;
            margin-top: 18px;
        }

        .notification-actions form {
            margin: 0;
        }

        .message-info {
            margin: 12px 0;
        }

        .notification-time {
            color: #64748b;
            font-size: 13px;
        }

        .empty-state {
            padding: 35px;
            text-align: center;
            background: white;
            border-radius: 8px;
        }

        .alert {
            padding: 14px;
            margin: 20px 0;
            border-radius: 6px;
        }

        .alert-success {
            background: #dcfce7;
            color: #166534;
        }

        .alert-error {
            background: #fee2e2;
            color: #991b1b;
        }

        .pagination {
            margin-top: 25px;
        }

        @media (max-width: 600px) {
            .container {
                margin: 15px auto;
                padding: 15px;
            }

            .page-header {
                align-items: flex-start;
            }
        }
    </style>
</head>

<body>

<div class="container">

    <div class="page-header">
        <div>
            <h1>Notifications</h1>
            <p>Manage all your notifications here.</p>
        </div>

        <a href="{{ route('dashboard') }}" class="btn btn-gray">
            Back to Dashboard
        </a>
    </div>

    <hr style="margin: 25px 0;">

    @if (session('success'))
        <div class="alert alert-success">
            {{ session('success') }}
        </div>
    @endif

    @if (session('error'))
        <div class="alert alert-error">
            {{ session('error') }}
        </div>
    @endif

    <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 15px; margin-bottom: 20px;">

        <strong>
            Unread Notifications: {{ $unreadNotificationsCount }}
        </strong>

        @if ($unreadNotificationsCount > 0)
            <form action="{{ route('notifications.read-all') }}" method="POST">
                @csrf

                <button type="submit" class="btn btn-blue">
                    Mark All as Read
                </button>
            </form>
        @endif

    </div>

    @forelse ($notifications as $notification)

        <div class="notification {{ $notification->read_at ? 'read' : '' }}">

            <div class="notification-header">

                <strong>
                    {{ $notification->data['subject'] ?? 'New Notification' }}
                </strong>

                @if (!$notification->read_at)
                    <span class="unread-label">Unread</span>
                @else
                    <span class="read-label">Read</span>
                @endif

            </div>

            <p class="message-info">
                From:
                {{ $notification->data['sender_name'] ?? 'Unknown' }}
            </p>

            <p>
                {{ $notification->data['body_preview'] ?? 'You have a new notification.' }}
            </p>

            <div class="notification-time">
                {{ $notification->created_at->diffForHumans() }}
            </div>

            <div class="notification-actions">

                @if (!empty($notification->data['message_id']))

                    <form
                        action="{{ route('notifications.read', $notification->id) }}"
                        method="POST"
                    >
                        @csrf

                        <button type="submit" class="btn btn-blue">
                            View Message
                        </button>
                    </form>

                @endif

                <form
                    action="{{ route('notifications.destroy', $notification->id) }}"
                    method="POST"
                    onsubmit="return confirm('Are you sure you want to delete this notification?');"
                >
                    @csrf
                    @method('DELETE')

                    <button type="submit" class="btn btn-red">
                        Delete
                    </button>
                </form>

            </div>

        </div>

    @empty

        <div class="empty-state">
            <h3>No Notifications</h3>
            <p>You don't have any notifications yet.</p>
        </div>

    @endforelse

    <div class="pagination">
        {{ $notifications->links() }}
    </div>

</div>

</body>
</html>
