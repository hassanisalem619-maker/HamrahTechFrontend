<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Illuminate\View\View;

class NotificationController extends Controller
{
    /**
     * Display all notifications belonging to the authenticated user.
     */
    public function index(Request $request): View
    {
        $user = $request->user();

        $notifications = $user->notifications()
            ->latest()
            ->paginate(20);

        $unreadNotificationsCount = $user->unreadNotifications()
            ->count();

        return view('notifications.index', compact(
            'notifications',
            'unreadNotificationsCount'
        ));
    }

    /**
     * Mark one notification as read.
     */
    public function markAsRead(
        Request $request,
        string $notification
    ): RedirectResponse {
        $userNotification = $request->user()
            ->notifications()
            ->whereKey($notification)
            ->firstOrFail();

        $userNotification->markAsRead();

        $messageId = $userNotification->data['message_id'] ?? null;

        if ($messageId) {
            return redirect()->route(
                'developer-messages.show',
                $messageId
            );
        }

        return redirect()
            ->route('notifications.index')
            ->with('error', 'The related message could not be found.');
    }

    /**
     * Mark all unread notifications as read.
     */
    public function markAllAsRead(Request $request): RedirectResponse
    {
        $request->user()
            ->unreadNotifications()
            ->update(['read_at' => now()]);

        return redirect()
            ->route('notifications.index')
            ->with('success', 'All notifications have been marked as read.');
    }

    /**
     * Delete one notification belonging to the authenticated user.
     */
    public function destroy(
        Request $request,
        string $notification
    ): RedirectResponse {
        $userNotification = $request->user()
            ->notifications()
            ->whereKey($notification)
            ->firstOrFail();

        $userNotification->delete();

        return redirect()
            ->route('notifications.index')
            ->with('success', 'Notification deleted successfully.');
    }
}
