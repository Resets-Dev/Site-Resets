Modelo 3D da Logo Oficial (GLB)
===============================

Para substituir a logo 3D procedural pelo seu modelo oficial:

1. Exporte sua logo em formato `.glb` (com origem centralizada e escala normalizada).
2. Salve o arquivo exatamente neste caminho:
   public/models/logo.glb

Assim que o arquivo `public/models/logo.glb` existir, o site detectará
automaticamente e carregará o modelo via `useGLTF` mantendo todas as
interações (parallax, hover, drag 360° e reação aos painéis).
