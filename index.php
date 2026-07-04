<?php
session_start();
if (isset($_SESSION['user_id'])) {
    if ($_SESSION['role'] === 'admin') {
        header('Location: admin/index.php');
    } else {
        header('Location: home.php');
    }
    exit;
}
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Login - CetakPro</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <style>
        body {
            font-family: 'Inter', sans-serif;
            background-color: #eef2f6; /* Soft blue-gray bg */
        }
        
        /* Minimalist Input Styles */
        .minimal-input {
            background-color: #f8fafc;
            border: 1px solid transparent;
            transition: all 0.3s ease;
        }
        .minimal-input:focus {
            background-color: #ffffff;
            border-left: 4px solid #3b82f6; /* Blue left border on focus like the image */
            outline: none;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
        }
    </style>
</head>
<body class="min-h-screen flex items-center justify-center p-4 sm:p-8">

    <div class="w-full max-w-[1000px] bg-white rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.1)] flex flex-col md:flex-row overflow-hidden min-h-[600px]">
        
        <!-- LEFT PANEL (Blue Gradient & Graphics) -->
        <div class="w-full md:w-1/2 bg-gradient-to-br from-[#1e88e5] to-[#1565c0] relative overflow-hidden flex flex-col justify-between p-10 md:p-14 lg:p-16 text-white">
            
            <!-- Decorative SVG Waves & Shapes -->
            <svg class="absolute top-0 left-0 w-full h-auto opacity-30" viewBox="0 0 500 200" preserveAspectRatio="none">
                <path d="M0,50 C150,150 350,0 500,100 L500,0 L0,0 Z" fill="#ffffff"></path>
            </svg>
            <svg class="absolute bottom-0 left-0 w-full h-auto opacity-40 mix-blend-overlay" viewBox="0 0 500 200" preserveAspectRatio="none">
                <path d="M0,150 C150,50 350,200 500,100 L500,200 L0,200 Z" fill="#ffffff"></path>
            </svg>
            
            <!-- Abstract Dots/Lines -->
            <div class="absolute top-20 right-20 w-8 h-8 rounded-full border border-white/40"></div>
            <div class="absolute bottom-32 right-12 w-12 h-12 rounded-full border border-white/30 flex items-center justify-center">
                <div class="w-2 h-2 bg-white rounded-full"></div>
            </div>
            <div class="absolute top-1/2 left-10 w-2 h-2 bg-white/50 rounded-full"></div>
            <div class="absolute w-[200px] h-px bg-white/30 transform -rotate-45 top-20 left-10"></div>
            <div class="absolute w-[150px] h-px bg-white/20 transform -rotate-45 bottom-40 left-0"></div>

            <!-- Header -->
            <div class="relative z-10 flex items-center gap-2">
                <i class="fa-solid fa-print text-xl"></i>
                <span class="font-bold tracking-wider text-sm uppercase">CetakPro</span>
            </div>

            <!-- Main Text -->
            <div class="relative z-10 text-center my-12">
                <p class="text-sm font-semibold tracking-wide text-white/90 mb-2">Nice to see you again</p>
                <h1 class="text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight mb-4 uppercase">Welcome Back</h1>
                <div class="w-12 h-1 bg-white mx-auto rounded-full mb-6"></div>
                <p class="text-xs text-white/90 leading-relaxed max-w-sm mx-auto font-medium">
                    Pusat alat percetakan cerdas. Tingkatkan produktivitas dengan puluhan utilitas premium dan akses ratusan template desain siap cetak beresolusi tinggi. Selesaikan tugas dalam hitungan menit!
                </p>
            </div>
            
            <!-- Empty footer space to push content to middle -->
            <div class="relative z-10"></div>
        </div>

        <!-- RIGHT PANEL (Login Form) -->
        <div class="w-full md:w-1/2 bg-white p-10 md:p-14 lg:p-16 flex flex-col justify-center relative">
            
            <div class="max-w-sm mx-auto w-full">
                <!-- Title -->
                <div class="text-center mb-8">
                    <h2 class="text-2xl font-bold text-[#3b82f6] mb-3">Login Account</h2>
                    <p class="text-[11px] text-slate-400 leading-relaxed px-4">
                        Silakan masukkan kredensial Anda untuk mengakses dashboard pengelola CetakPro.
                    </p>
                </div>

                <?php if (isset($_SESSION['error'])): ?>
                    <div class="bg-red-50 text-red-500 p-3 rounded-lg mb-6 text-xs text-center border border-red-100 font-medium">
                        <?php 
                            echo htmlspecialchars($_SESSION['error']); 
                            unset($_SESSION['error']);
                        ?>
                    </div>
                <?php endif; ?>

                <form action="auth/login_process" method="POST" class="space-y-5">
                    
                    <div>
                        <input type="email" id="email" name="email" required class="w-full px-5 py-3.5 text-sm rounded-lg minimal-input text-slate-700 placeholder-slate-400" placeholder="Email ID">
                    </div>

                    <div>
                        <input type="password" id="password" name="password" required class="w-full px-5 py-3.5 text-sm rounded-lg minimal-input text-slate-700 placeholder-slate-400" placeholder="Password">
                    </div>

                    <div class="flex items-center justify-between pt-2 pb-4">
                        <label class="flex items-center gap-2 cursor-pointer group">
                            <div class="relative flex items-center justify-center">
                                <input type="checkbox" class="peer sr-only">
                                <div class="w-4 h-4 border border-slate-300 rounded peer-checked:bg-blue-500 peer-checked:border-blue-500 transition-colors"></div>
                                <i class="fa-solid fa-check text-white text-[10px] absolute opacity-0 peer-checked:opacity-100"></i>
                            </div>
                            <span class="text-[11px] font-medium text-slate-500 group-hover:text-slate-700 transition-colors">Keep me signed in</span>
                        </label>
                        
                        <a href="#" class="text-[11px] font-medium text-blue-500 hover:text-blue-600 transition-colors">Forgot password?</a>
                    </div>

                    <button type="submit" class="w-full bg-[#1e88e5] text-white font-bold text-xs tracking-wider uppercase py-4 px-4 rounded-full hover:bg-[#1565c0] focus:outline-none focus:ring-4 focus:ring-blue-500/30 transition-all shadow-[0_8px_20px_rgba(30,136,229,0.3)]">
                        Login
                    </button>
                </form>
                
                <!-- Demo Info -->
                <div class="mt-8 pt-6 border-t border-slate-100 text-center">
                    <p class="text-[11px] text-slate-500">
                        Demo Account:<br>
                        <strong class="text-slate-700">demo@cetakpro.com</strong> / <strong class="text-slate-700">demo123</strong>
                    </p>
                </div>

            </div>
            
            <div class="absolute bottom-6 w-full text-center left-0">
                <p class="text-[10px] font-semibold text-slate-400 tracking-wide">designed by <span class="text-slate-700">CetakPro Team</span></p>
            </div>
            
        </div>
    </div>

</body>
</html>
