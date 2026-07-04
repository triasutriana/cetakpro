<?php require_once '../../auth/check_auth.php'; ?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Sistem Berita Acara AI Lengkap - STI UMK</title>
    
    <!-- 1. TAILWIND CSS CDN -->
    <script src="https://cdn.tailwindcss.com"></script>
    
    <!-- 2. REACT & REACT DOM CDN -->
    <script src="https://unpkg.com/react@18/umd/react.development.js" crossorigin></script>
    <script src="https://unpkg.com/react-dom@18/umd/react-dom.development.js" crossorigin></script>
    
    <!-- 3. BABEL CDN -->
    <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
    
    <!-- 4. LUCIDE ICONS CDN -->
    <script src="https://unpkg.com/lucide@latest"></script>

    <!-- QUILL.JS (WYSIWYG EDITOR) -->
    <link href="https://cdn.jsdelivr.net/npm/quill@2.0.2/dist/quill.snow.css" rel="stylesheet" />
    <script src="https://cdn.jsdelivr.net/npm/quill@2.0.2/dist/quill.js"></script>

    <!-- 6. HTML2PDF -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"></script>

    <script>
        tailwind.config = {
            theme: {
                extend: {
                    fontFamily: {
                        sans: ['Arial', 'Helvetica', 'sans-serif'],
                    },
                    colors: {
                        navy: { 800: '#1e293b', 900: '#0f172a' },
                        gold: '#d97706',
                    }
                }
            }
        }
    </script>
    <link rel="stylesheet" href="style.css?v=<?= time(); ?>">
</head>
<body class="min-h-screen">
    <div id="root"></div>
    <script>
        fetch('script.js?v=' + new Date().getTime())
            .then(res => res.text())
            .then(code => {
                try {
                    const transformed = Babel.transform(code, { presets: [['react', {runtime: 'classic'}]] }).code;
                    const script = document.createElement('script');
                    script.innerHTML = transformed;
                    document.body.appendChild(script);
                } catch(e) {
                    document.body.innerHTML += '<div style="color:red; padding:20px; background:#fee; position:relative; z-index:9999;">' + 
                        '<b>Babel Compile Error:</b> <br><pre>' + e.message + '\n\n' + e.stack + '</pre></div>';
                }
            })
            .catch(e => {
                document.body.innerHTML += '<div style="color:red; padding:20px;">Fetch error: ' + e.message + '</div>';
            });
    </script>
</body>
</html>

