<?php
// SMART AI TECH private server endpoint. Keep api/config.php out of GitHub.
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');
header('Access-Control-Allow-Origin: same-origin');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); echo json_encode(['error'=>'Method not allowed']); exit; }
$configFile = __DIR__ . '/config.php';
if (!is_file($configFile)) { http_response_code(503); echo json_encode(['error'=>'AI setup is not complete yet. The site owner needs to add the private API key.']); exit; }
$config = require $configFile;
$apiKey = is_array($config) ? ($config['gemini_api_key'] ?? '') : '';
if (!$apiKey || $apiKey === 'PASTE_GEMINI_API_KEY_HERE') { http_response_code(503); echo json_encode(['error'=>'AI setup is not complete yet.']); exit; }
$body = json_decode(file_get_contents('php://input'), true);
$messages = $body['messages'] ?? [];
if (!is_array($messages) || count($messages) < 1 || count($messages) > 10) { http_response_code(400); echo json_encode(['error'=>'Please send a valid message.']); exit; }
$contents = [];
foreach ($messages as $item) {
  $role = ($item['role'] ?? '') === 'assistant' ? 'model' : 'user';
  $content = trim((string)($item['content'] ?? ''));
  if ($content === '' || strlen($content) > 4800) continue;
  $contents[] = ['role'=>$role, 'parts'=>[['text'=>$content]]];
}
if (!$contents || end($contents)['role'] !== 'user') { http_response_code(400); echo json_encode(['error'=>'Please enter a question.']); exit; }
$payload = ['system_instruction'=>['parts'=>[['text'=>'You are SMART AI, a friendly and accurate technology assistant on SMART AI TECH. Help with smartphones, Android, apps, AI tools, gadgets and general technology. Explain simply. Reply in the language the visitor uses, including Urdu or Roman Urdu. If unsure, say so. Never request passwords, OTPs or private credentials.']]], 'contents'=>$contents, 'generationConfig'=>['temperature'=>0.6,'maxOutputTokens'=>700]];
$url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=' . rawurlencode($apiKey);
$ch = curl_init($url);
curl_setopt_array($ch, [CURLOPT_POST=>true, CURLOPT_RETURNTRANSFER=>true, CURLOPT_HTTPHEADER=>['Content-Type: application/json'], CURLOPT_POSTFIELDS=>json_encode($payload), CURLOPT_TIMEOUT=>35]);
$result = curl_exec($ch); $status = curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch);
if ($result === false || $status < 200 || $status >= 300) { http_response_code(502); echo json_encode(['error'=>'The AI service could not answer right now. Please try again.']); exit; }
$decoded = json_decode($result, true); $reply = $decoded['candidates'][0]['content']['parts'][0]['text'] ?? '';
if (!$reply) { http_response_code(502); echo json_encode(['error'=>'The AI service returned an empty answer.']); exit; }
echo json_encode(['reply'=>$reply], JSON_UNESCAPED_UNICODE);
