<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Attributes\Fillable;

#[Fillable([
    'sender_id',
    'receiver_id',
    'subject',
    'body',
    'read_at',
])]
class DeveloperMessage extends Model
{
    // Message sender
    public function sender(): BelongsTo
    {
        return $this->belongsTo(User::class, 'sender_id');
    }

    // Message receiver
    public function receiver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'receiver_id');
    }

    // Cast message attributes
    protected function casts(): array
    {
        return [
            'read_at' => 'datetime',
        ];
    }
}
