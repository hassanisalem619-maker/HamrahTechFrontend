<?php

namespace App\Http\Controllers;

use App\Models\DeveloperMessage;
use App\Models\User;
use App\Notifications\NewDeveloperMessageNotification;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Illuminate\View\View;

class DeveloperMessageController extends Controller
{
    /**
     * Display received messages.
     */
    public function index(Request $request): View
    {
        $user = $request->user();

        $messages = $user->receivedMessages()
            ->with('sender')
            ->latest()
            ->paginate(15);

        $unreadCount = $user->receivedMessages()
            ->whereNull('read_at')
            ->count();

        return view('developer-messages.index', [
            'messages' => $messages,
            'unreadCount' => $unreadCount,
        ]);
    }

    /**
     * Display sent messages.
     */
    public function sent(Request $request): View
    {
        $messages = $request->user()
            ->sentMessages()
            ->with('receiver')
            ->latest()
            ->paginate(15);

        return view('developer-messages.sent', [
            'messages' => $messages,
        ]);
    }

    /**
     * Store a new message.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'receiver_id' => [
                'required',
                'integer',
                'exists:developer_profiles,user_id',
            ],
            'subject' => [
                'nullable',
                'string',
                'max:150',
            ],
            'body' => [
                'required',
                'string',
                'max:5000',
            ],
        ]);

        if ((int) $validated['receiver_id'] === (int) $request->user()->id) {
            return back()
                ->withErrors([
                    'receiver_id' => 'You cannot send a message to yourself.',
                ])
                ->withInput();
        }

        // Find the receiver.
        $receiver = User::findOrFail($validated['receiver_id']);

        // Create the message.
        $message = $request->user()->sentMessages()->create([
            'receiver_id' => $receiver->id,
            'subject' => $validated['subject'] ?? null,
            'body' => $validated['body'],
        ]);

        // Send a database notification.
        $receiver->notify(
            new NewDeveloperMessageNotification(
                $message,
                $request->user()->name
            )
        );

        return back()->with('success', 'Message sent successfully.');
    }

    /**
     * Display a received or sent message.
     */
    public function show(
        Request $request,
        DeveloperMessage $message
    ): View {
        $userId = $request->user()->id;

        $message = DeveloperMessage::query()
            ->with(['sender', 'receiver'])
            ->whereKey($message->id)
            ->where(function ($query) use ($userId) {
                $query->where('sender_id', $userId)
                    ->orWhere('receiver_id', $userId);
            })
            ->firstOrFail();

        $canReply = (int) $message->receiver_id === (int) $userId;

        // Mark the message as read only for its receiver.
        if ($canReply && $message->read_at === null) {
            $message->update([
                'read_at' => now(),
            ]);
        }

        return view('developer-messages.show', [
            'message' => $message,
            'canReply' => $canReply,
        ]);
    }

    /**
     * Reply to a received message.
     */
    public function reply(
        Request $request,
        DeveloperMessage $message
    ): RedirectResponse {
        $receivedMessage = $request->user()
            ->receivedMessages()
            ->findOrFail($message->id);

        $validated = $request->validate([
            'body' => [
                'required',
                'string',
                'max:5000',
            ],
        ]);

        // Find the original sender.
        $receiver = User::findOrFail($receivedMessage->sender_id);

        // Create the reply.
        $reply = $request->user()->sentMessages()->create([
            'receiver_id' => $receiver->id,
            'subject' => $receivedMessage->subject
                ? 'Re: ' . $receivedMessage->subject
                : null,
            'body' => $validated['body'],
        ]);

        // Notify the original sender.
        $receiver->notify(
            new NewDeveloperMessageNotification(
                $reply,
                $request->user()->name
            )
        );

        return back()->with('success', 'Reply sent successfully.');
    }

    /**
     * Delete a message belonging to the authenticated user.
     */
    public function destroy(
        Request $request,
        DeveloperMessage $message
    ): RedirectResponse {
        $userId = $request->user()->id;

        $authorizedMessage = DeveloperMessage::query()
            ->whereKey($message->id)
            ->where(function ($query) use ($userId) {
                $query->where('sender_id', $userId)
                    ->orWhere('receiver_id', $userId);
            })
            ->firstOrFail();

        $wasSent = (int) $authorizedMessage->sender_id === (int) $userId;

        $authorizedMessage->delete();

        return redirect()
            ->route(
                $wasSent
                    ? 'developer-messages.sent'
                    : 'developer-messages.index'
            )
            ->with('success', 'Message deleted successfully.');
    }
}
