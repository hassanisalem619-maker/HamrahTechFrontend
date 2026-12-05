<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('developer_messages', function (Blueprint $table) {
            $table->id();

            // Message sender
            $table->foreignId('sender_id')
                ->constrained('users')
                ->cascadeOnDelete();

            // Message receiver
            $table->foreignId('receiver_id')
                ->constrained('users')
                ->cascadeOnDelete();

            // Message content
            $table->string('subject', 150)->nullable();
            $table->text('body');

            // Message read status
            $table->timestamp('read_at')->nullable();

            $table->timestamps();

            // Indexes for faster message queries
            $table->index(['sender_id', 'receiver_id']);
            $table->index(['receiver_id', 'read_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('developer_messages');
    }
};
