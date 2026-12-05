<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Attributes\Fillable;

#[Fillable([
    'user_id',
    'title',
    'slug',
    'description',
    'image',
    'github_url',
    'live_url',
    'technologies',
    'status',
])]
class DeveloperProject extends Model
{
    protected function casts(): array
    {
        return [
            'technologies' => 'array',
        ];
    }

    /**
     * Get the user who owns this project.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
