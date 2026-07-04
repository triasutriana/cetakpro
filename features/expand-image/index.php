<?php require_once '../../auth/check_auth.php'; ?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Expand Image AI - CetakPro</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
    <script src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
    <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
    <script src="https://unpkg.com/lucide@latest"></script>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    
    <style>
        body { font-family: 'Inter', sans-serif; background-color: #f8fafc; overflow-x: hidden; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
        
        .checkerboard {
            background-color: #e5e5f7;
            opacity: 0.8;
            background-image:  repeating-linear-gradient(45deg, #cbd5e1 25%, transparent 25%, transparent 75%, #cbd5e1 75%, #cbd5e1), repeating-linear-gradient(45deg, #cbd5e1 25%, #e5e5f7 25%, #e5e5f7 75%, #cbd5e1 75%, #cbd5e1);
            background-position: 0 0, 10px 10px;
            background-size: 20px 20px;
        }

        /* Styling Handle Drag */
        .resize-handle {
            position: absolute;
            width: 16px;
            height: 16px;
            background-color: #3b82f6;
            border: 2px solid white;
            border-radius: 50%;
            z-index: 10;
            box-shadow: 0 2px 4px rgba(0,0,0,0.2);
            transition: transform 0.1s;
        }
        .resize-handle:hover {
            transform: scale(1.3);
        }
        .handle-n { top: -8px; left: 50%; transform: translateX(-50%); cursor: ns-resize; }
        .handle-s { bottom: -8px; left: 50%; transform: translateX(-50%); cursor: ns-resize; }
        .handle-e { right: -8px; top: 50%; transform: translateY(-50%); cursor: ew-resize; }
        .handle-w { left: -8px; top: 50%; transform: translateY(-50%); cursor: ew-resize; }
        
        .handle-n:hover, .handle-s:hover { transform: translateX(-50%) scale(1.3); }
        .handle-e:hover, .handle-w:hover { transform: translateY(-50%) scale(1.3); }
    </style>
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

