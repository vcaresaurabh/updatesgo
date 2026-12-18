<?php
// UPDATESGO Printer Guides — contact form handler (corrections and suggestions only)
header('Content-Type: text/plain; charset=UTF-8');
header('X-Robots-Tag: noindex');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); echo 'Invalid request.'; exit; }

// Honeypot: bots fill the hidden "website" field. Pretend success, send nothing.
if (!empty($_POST['website'])) { echo 'Thank you. Your message has been received.'; exit; }

$clean = function ($v, $max) {
    $v = trim((string)$v);
    $v = str_replace(["\r", "\n", "%0a", "%0d"], ' ', $v);
    return mb_substr($v, 0, $max);
};
$name    = $clean($_POST['name'] ?? '', 80);
$email   = filter_var(trim((string)($_POST['email'] ?? '')), FILTER_VALIDATE_EMAIL);
$topic   = $clean($_POST['topic'] ?? 'General', 80);
$message = mb_substr(trim((string)($_POST['comment'] ?? '')), 0, 4000);
$consent = ($_POST['consent'] ?? '') === 'yes';

if ($name === '' || !$email || $message === '' || !$consent) {
    http_response_code(422);
    echo 'Please fill in every field and tick the consent box.';
    exit;
}

$to      = 'support@updatesgo.com, updatesgofirst@gmail.com';
$subject = 'UPDATESGO Printer Guides: ' . $topic;
$body    = "New message from the updatesgo.com contact form\n\n"
         . "Name: $name\nEmail: $email\nTopic: $topic\n\nMessage:\n$message\n\n"
         . "Sent: " . gmdate('Y-m-d H:i') . " UTC\n";
$headers = "From: UPDATESGO Printer Guides <noreply@updatesgo.com>\r\n"
         . "Reply-To: $email\r\n"
         . "Content-Type: text/plain; charset=UTF-8\r\n";

if (mail($to, $subject, $body, $headers)) {
    echo 'Thank you. Your message has been received.';
} else {
    http_response_code(500);
    echo 'Sorry, the message could not be sent. Please email support@updatesgo.com.';
}
