<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller {
  public function register(Request $r) {
    $r->validate([
      'name'=>'required',
      'email'=>'required|email|unique:users,email',
      'password'=>'required|min:6'
    ]);
    $u = User::create([
      'name'=>$r->name,
      'email'=>$r->email,
      'password'=>Hash::make($r->password),
    ]);
    return response()->json(['message'=>'registered']);
  }

  public function login(Request $r) {
    $r->validate(['email'=>'required|email','password'=>'required']);
    $u = User::where('email',$r->email)->first();
    if (!$u || !Hash::check($r->password, $u->password)) {
      return response()->json(['error'=>'invalid credentials'], 401);
    }
    $token = $u->createToken('auth')->plainTextToken;
    return response()->json(['token'=>$token, 'user'=>$u]);
    return response()->json([
        'token' => $token,
        'user' => [
            'id' => $u->id,
            'name' => $u->name,
            'email' => $u->email,
            'is_admin' => $u->role === 'admin', // ✅ send role info
        ],
    ]);
  }

  public function me(Request $r) {
    return response()->json(['user'=>$r->user()]);
  }
}
