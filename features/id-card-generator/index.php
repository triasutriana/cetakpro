<?php require_once '../../auth/check_auth.php'; ?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>ID Card Massal Generator (VDP) - CetakPro</title>
    
    <!-- Tailwind & Fonts -->
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    
    <!-- Icons -->
    <script src="https://unpkg.com/lucide@latest"></script>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    
    <!-- React & Babel -->
    <script src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
    <script src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
    <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
    
    <!-- VDP Specific Libraries -->
    <!-- Fabric.js for Canvas Editor -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/fabric.js/5.3.1/fabric.min.js"></script>
    <!-- SheetJS for Excel -->
    <script src="https://cdn.sheetjs.com/xlsx-latest/package/dist/xlsx.full.min.js"></script>
    <!-- JSZip for Mass Photos -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"></script>
    <!-- QRCode & JsBarcode -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jsbarcode/3.11.5/JsBarcode.all.min.js"></script>
    <!-- jsPDF for PDF Export -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>

    <script>
        window.onerror = function(message, source, lineno, colno, error) {
            document.body.innerHTML += '<div style="color:red; padding:20px; background:#fee; position:absolute; top:0; left:0; width:100%; z-index:9999;">' + 
                '<b>Error:</b> ' + message + '<br><b>Line:</b> ' + lineno + '<br><b>Source:</b> ' + source + 
                '</div>';
        };
    </script>

    <style>
        body { font-family: 'Inter', sans-serif; background-color: #f8fafc; overflow-x: hidden; }
        ::-webkit-scrollbar { width: 8px; height: 8px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
        ::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
        .gradient-text {
            background-clip: text;
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-image: linear-gradient(to right, #2563eb, #8b5cf6);
        }
        .canvas-container {
            margin: 0 auto;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
            border-radius: 8px;
            overflow: hidden;
            background: white;
        }
    </style>
</head>
<body class="bg-gray-50 text-gray-900">
    <div id="root"></div>
    <script>
        fetch('script.js?v=' + new Date().getTime())
            .then(res => res.text())
            .then(code => {
                try {
                    const transformed = Babel.transform(code, { presets: [['react', {runtime: 'classic'}]] }).code;
                    // Inject script tag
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

