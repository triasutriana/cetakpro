<?php require_once '../../auth/check_auth.php'; ?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Aplikasi Web Kedelapan - PDF Tools Offline</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
    <script src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
    <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
    <script src="https://unpkg.com/lucide@latest"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
    
    <link rel="stylesheet" href="style.css?v=<?= time(); ?>">
</head>
<body class="bg-gray-50 text-gray-900 font-sans">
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


