<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>User Role Management</title>

    <style>
        body {
            font-family: Arial, sans-serif;
            background: #f4f6f9;
            margin: 0;
            padding: 30px;
        }

        .container {
            max-width: 1100px;
            margin: auto;
            background: white;
            padding: 25px;
            border-radius: 10px;
        }

        h2 {
            margin-bottom: 20px;
        }

        table {
            width: 100%;
            border-collapse: collapse;
        }

        th, td {
            padding: 14px;
            border-bottom: 1px solid #ddd;
            text-align: left;
        }

        th {
            background: #f0f2f5;
        }

        .role {
            display: inline-block;
            padding: 5px 10px;
            margin: 2px;
            background: #e8f0fe;
            border-radius: 5px;
        }

        select {
            padding: 8px;
            border: 1px solid #ccc;
            border-radius: 5px;
        }

        button {
            padding: 8px 14px;
            background: #2563eb;
            color: white;
            border: none;
            border-radius: 5px;
            cursor: pointer;
        }

        button:hover {
            background: #1d4ed8;
        }

        .success {
            padding: 12px;
            background: #d1fae5;
            color: #065f46;
            margin-bottom: 20px;
            border-radius: 5px;
        }

        .error {
            color: #dc2626;
            font-size: 13px;
            margin-top: 5px;
        }

        .empty {
            text-align: center;
            padding: 25px;
            color: #777;
        }
    </style>
</head>

<body>

<div class="container">

    <h2>User Role Management</h2>

    @if(session('success'))
        <div class="success">
            {{ session('success') }}
        </div>
    @endif

    @if($errors->any())
        <div class="error">
            @foreach($errors->all() as $error)
                <p>{{ $error }}</p>
            @endforeach
        </div>
    @endif

    <table>
        <thead>
            <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Current Roles</th>
                @if(auth()->user()->hasRole('super_admin'))
                    <th>Change Role</th>
                @endif
            </tr>
        </thead>

        <tbody>

            @forelse($users as $user)

                <tr>
                    <td>{{ $user->id }}</td>

                    <td>{{ $user->name }}</td>

                    <td>{{ $user->email }}</td>

                    <td>
                        @forelse($user->roles as $role)
                            <span class="role">
                                {{ $role->name }}
                            </span>
                        @empty
                            No Role
                        @endforelse
                    </td>

                    @if(auth()->user()->hasRole('super_admin'))
                        <td>

                            <form action="{{ route('admin.roles.update', $user->id) }}"
                                  method="POST">

                                @csrf
                                @method('PUT')

                                <select name="role_id" required>

                                    @foreach($roles as $role)
                                        <option value="{{ $role->id }}"
                                            @selected($user->roles->contains('id', $role->id))>
                                            {{ $role->name }}
                                        </option>
                                    @endforeach

                                </select>

                                <button type="submit">
                                    Update
                                </button>

                            </form>

                        </td>
                    @endif

                </tr>

            @empty

                <tr>
                    <td colspan="5" class="empty">
                        No users found.
                    </td>
                </tr>

            @endforelse

        </tbody>
    </table>

    <div style="margin-top: 20px;">
        {{ $users->links() }}
    </div>

</div>

</body>
</html>
