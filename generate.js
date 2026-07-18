export default async function handler(req, res) {
    // Habilita o CORS para permitir requisições do seu frontend
    res.setHeader('Access-Control-Allow-Credentials', true);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
    res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }

    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Método não permitido' });
    }

    // Puxa a chave de forma segura das variáveis ocultas do servidor Vercel
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        return res.status(500).json({ error: 'Chave de API do Gemini não configurada no servidor Vercel.' });
    }

    try {
        const { promptText } = req.body;
        if (!promptText) {
            return res.status(400).json({ error: 'O campo promptText é obrigatório.' });
        }

        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${apiKey}`;

        const response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ contents: [{ parts: [{ text: promptText }] }] })
        });

        if (!response.ok) {
            const errorText = await response.text();
            return res.status(response.status).json({ error: errorText });
        }

        const data = await response.json();
        const reply = data.candidates[0].content.parts[0].text;

        // Retorna apenas o texto gerado de forma limpa para o seu celular
        return res.status(200).json({ text: reply });
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
}