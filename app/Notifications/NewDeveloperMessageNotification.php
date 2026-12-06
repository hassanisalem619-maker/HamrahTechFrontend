<?php

namespace App\Notifications;

use App\Models\DeveloperMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Support\Str;

class NewDeveloperMessageNotification extends Notification
{
    protected DeveloperMessage $message;

    protected string $senderName;

    /**
     * Create a new notification instance.
     */
    public function __construct(
        DeveloperMessage $message,
        string $senderName
    ) {
        $this->message = $message;
        $this->senderName = $senderName;
    }

    /**
     * Get the notification delivery channels.
     */
    public function via(object $notifiable): array
    {
        return ['database'];
    }

    /**
     * Get the array representation of the notification.
     */
    public function toArray(object $notifiable): array
    {
        return [
            'message_id' => $this->message->id,

            'sender_id' => $this->message->sender_id,

            'sender_name' => $this->senderName,

            'subject' => $this->message->subject ?? 'No Subject',

            'body_preview' => Str::limit(
                $this->message->body,
                100
            ),

            'url' => route(
                'developer-messages.show',
                $this->message->id
            ),
        ];
    }
}
