<?php require_once '../../auth/check_auth.php'; ?>
<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Cover Laporan Generator Profesional</title>
    <!-- Tailwind CSS -->
    <script src="https://cdn.tailwindcss.com"></script>
    <!-- Google Fonts -->
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Outfit:wght@500;600;700;800;900&family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600&family=Fira+Code:wght@400;500&display=swap" rel="stylesheet">
    <!-- FontAwesome Icons -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <!-- React & ReactDOM -->
    <script crossorigin src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
    <script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
    <!-- Babel for JSX -->
    <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
    <!-- html2pdf.js -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js" crossorigin="anonymous" referrerpolicy="no-referrer"></script>

    <script>
        tailwind.config = {
            theme: {
                extend: {
                    fontFamily: {
                        sans: ['Inter', 'sans-serif'],
                        heading: ['Outfit', 'sans-serif'],
                        serif: ['Playfair Display', 'serif'],
                        mono: ['Fira Code', 'monospace']
                    }
                }
            }
        }
    </script>
    
    <link rel="stylesheet" href="style.css?v=<?= time(); ?>">
</head>

<body class="min-h-screen flex flex-col justify-between">
    <div id="root" class="h-screen w-full"></div>

    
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


