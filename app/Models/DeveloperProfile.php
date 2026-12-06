<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Attributes\Fillable;

#[Fillable([
    'user_id',
    'avatar',
    'job_title',
    'skills',
    'bio',
    'location',
    'experience_years',
    'github_url',
    'linkedin_url',
    'website_url',
    'availability',
])]
class DeveloperProfile extends Model
{
    // Developer profile belongs to one user.
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    // Cast profile attributes.
    protected function casts(): array
    {
        return [
            'skills' => 'array',
            'experience_years' => 'integer',
            'availability' => 'boolean',
        ];
    }
}
