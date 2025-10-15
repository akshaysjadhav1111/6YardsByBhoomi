<?php
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

// Always return JSON
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

// Debug log
error_reporting(E_ALL);
ini_set('display_errors', 1);
file_put_contents("debug_log.txt", "Script started\n", FILE_APPEND);

// ✅ Load PHPMailer via Composer autoload
require __DIR__ . '/vendor/autoload.php';

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $orderId = trim($_POST["orderId"] ?? "");
    $orderDataJson = trim($_POST["orderData"] ?? "");

    if (!empty($orderId) && !empty($orderDataJson)) {
        // Handle order email
        $orderData = json_decode($orderDataJson, true);
        if (!$orderData) {
            echo json_encode([
                "success" => false,
                "message" => "Invalid order data."
            ]);
            exit;
        }

        $customer = $orderData['customer'] ?? [];
        $shipping = $orderData['shipping'] ?? [];
        $items = $orderData['items'] ?? [];
        $totals = $orderData['totals'] ?? [];
        $promoCode = $orderData['promoCode'] ?? '';

        $name = trim(($customer['firstName'] ?? '') . ' ' . ($customer['lastName'] ?? ''));
        $email = $customer['email'] ?? '';
        $phone = $customer['phone'] ?? '';

        // Build order items HTML
        $itemsHtml = '';
        foreach ($items as $item) {
            $itemTotal = ($item['price'] ?? 0) * ($item['quantity'] ?? 1);
            $itemsHtml .= "
                <tr>
                    <td>{$item['name']}</td>
                    <td>{$item['quantity']}</td>
                    <td>₹" . number_format($item['price'], 0) . "</td>
                    <td>₹" . number_format($itemTotal, 0) . "</td>
                </tr>
            ";
        }

        $subtotal = $totals['subtotal'] ?? 0;
        $shippingCost = $totals['shipping'] ?? 0;
        $tax = $totals['tax'] ?? 0;
        $discount = $totals['discount'] ?? 0;
        $total = $totals['total'] ?? 0;

        $deliveryDate = date('d-m-Y', strtotime('+7 days'));

        // Email to self (admin)
        $adminMail = new PHPMailer(true);
        try {
            $adminMail->isSMTP();
            $adminMail->Host       = 'smtp.gmail.com';
            $adminMail->SMTPAuth   = true;
            $adminMail->Username   = 'swamivishwa0@gmail.com';
            $adminMail->Password   = 'skpwzqdmzzdgjtiz';
            $adminMail->SMTPSecure = PHPMailer::ENCRYPTION_SMTPS;
            $adminMail->Port       = 465;

            $adminMail->setFrom('swamivishwa0@gmail.com', '6 Yards by Bhoomi');
            $adminMail->addAddress('swamivishwa0@gmail.com');

            $adminMail->isHTML(true);
            $adminMail->Subject = "New Order Received - Order ID: $orderId";
            $adminMail->Body    = "
                <h2>New Order Details</h2>
                <p><strong>Order ID:</strong> $orderId</p>
                <h3>Customer Information</h3>
                <p><strong>Name:</strong> $name</p>
                <p><strong>Email:</strong> $email</p>
                <p><strong>Phone:</strong> $phone</p>
                <h3>Shipping Address</h3>
                <p>{$shipping['address']}, {$shipping['city']}, {$shipping['state']} {$shipping['pincode']}, {$shipping['country']}</p>
                <p><strong>Notes:</strong> {$shipping['notes']}</p>
                <h3>Order Items</h3>
                <table border='1' style='border-collapse: collapse; width: 100%;'>
                    <tr>
                        <th>Item</th>
                        <th>Quantity</th>
                        <th>Price</th>
                        <th>Total</th>
                    </tr>
                    $itemsHtml
                </table>
                <h3>Order Summary</h3>
                <p><strong>Subtotal:</strong> ₹" . number_format($subtotal, 0) . "</p>
                <p><strong>Shipping:</strong> ₹" . number_format($shippingCost, 0) . "</p>
                <p><strong>GST (18%):</strong> ₹" . number_format($tax, 0) . "</p>
                " . ($discount > 0 ? "<p><strong>Discount:</strong> -₹" . number_format($discount, 0) . "</p>" : "") . "
                <p><strong>Total:</strong> ₹" . number_format($total, 0) . "</p>
                " . (!empty($promoCode) ? "<p><strong>Promo Code:</strong> $promoCode</p>" : "") . "
                <p><strong>Expected Delivery:</strong> $deliveryDate</p>
            ";

            $adminMail->send();
        } catch (Exception $e) {
            file_put_contents("debug_log.txt", "Admin mail error: " . $adminMail->ErrorInfo . "\n", FILE_APPEND);
        }

        // Email to customer
        if (!empty($email)) {
            $customerMail = new PHPMailer(true);
            try {
                $customerMail->isSMTP();
                $customerMail->Host       = 'smtp.gmail.com';
                $customerMail->SMTPAuth   = true;
                $customerMail->Username   = 'swamivishwa0@gmail.com';
                $customerMail->Password   = 'skpwzqdmzzdgjtiz';
                $customerMail->SMTPSecure = PHPMailer::ENCRYPTION_SMTPS;
                $customerMail->Port       = 465;

                $customerMail->setFrom('swamivishwa0@gmail.com', '6 Yards by Bhoomi');
                $customerMail->addAddress($email, $name);

                $customerMail->isHTML(true);
                $customerMail->Subject = 'Order Confirmation - 6 Yards by Bhoomi';
                $customerMail->Body    = "
                    <p>Dear $name,</p>
                    <p>Thank you for your order! Your order has been successfully placed.</p>
                    <p><strong>Order ID:</strong> $orderId</p>
                    <p><strong>Total Amount:</strong> ₹" . number_format($total, 0) . "</p>
                    <p><strong>Expected Delivery:</strong> $deliveryDate</p>
                    <h3>Order Items</h3>
                    <table border='1' style='border-collapse: collapse; width: 100%;'>
                        <tr>
                            <th>Item</th>
                            <th>Quantity</th>
                            <th>Price</th>
                            <th>Total</th>
                        </tr>
                        $itemsHtml
                    </table>
                    <p>If you have any questions, please contact us.</p>
                    <p>Best regards,<br>6 Yards by Bhoomi</p>
                ";

                $customerMail->send();
            } catch (Exception $e) {
                file_put_contents("debug_log.txt", "Customer mail error: " . $customerMail->ErrorInfo . "\n", FILE_APPEND);
            }
        }

        file_put_contents("debug_log.txt", "Order emails sent successfully\n", FILE_APPEND);

        echo json_encode([
            "success" => true,
            "message" => "Order confirmation emails sent successfully!"
        ]);
        exit;
    }

    // Handle contact form
    $firstName = trim($_POST["firstName"] ?? "");
    $lastName  = trim($_POST["lastName"] ?? "");
    $email     = trim($_POST["email"] ?? "");
    $phone     = trim($_POST["phone"] ?? "");
    $message   = trim($_POST["message"] ?? "");

    $name = trim($firstName . " " . $lastName);

    $mail = new PHPMailer(true);

    try {
        file_put_contents("debug_log.txt", "Configuring PHPMailer...\n", FILE_APPEND);

        // ✅ Gmail SMTP settings (SMTPS on port 465)
        $mail->isSMTP();
        $mail->Host       = 'smtp.gmail.com';
        $mail->SMTPAuth   = true;
        $mail->Username   = 'swamivishwa0@gmail.com';   // Your Gmail
        $mail->Password   = 'skpwzqdmzzdgjtiz';          // Gmail App Password
        $mail->SMTPSecure = PHPMailer::ENCRYPTION_SMTPS;
        $mail->Port       = 465;

        // From + To
        $mail->setFrom('swamivishwa0@gmail.com', '6 Yards by Bhoomi');
        $mail->addAddress('swamivishwa0@gmail.com'); 
        if (!empty($email)) {
            $mail->addReplyTo($email, $name);
        }

        // Email body
        $mail->isHTML(true);
        $mail->Subject = 'Customer Details 6 Yards by Bhoomi';
        $mail->Body    = "
            <h2>Customer and Order Details</h2>
            <p><strong>Name:</strong> $name</p>
            <p><strong>Email:</strong> $email</p>
            <p><strong>Phone:</strong> $phone</p>
            <p><strong>Message:</strong><br>$message</p>
        ";

        $mail->send();

        // ✅ Auto-reply
        if (!empty($email)) {
            $autoReply = new PHPMailer(true);
            $autoReply->isSMTP();
            $autoReply->Host       = 'smtp.gmail.com';
            $autoReply->SMTPAuth   = true;
            $autoReply->Username   = 'swamivishwa0@gmail.com';
            $autoReply->Password   = 'skpwzqdmzzdgjtiz';
            $autoReply->SMTPSecure = PHPMailer::ENCRYPTION_SMTPS;
            $autoReply->Port       = 465;

            $autoReply->setFrom('swamivishwa0@gmail.com', '6 Yards by Bhoomi');
            $autoReply->addAddress($email, $name);
            $autoReply->isHTML(true);
            $autoReply->Subject = 'Thank you for shopping with 6 Yards by Bhoomi';
            $autoReply->Body    = "
                <p>Hi $name,</p>
                <p>Thank you for shopping with 6 Yards by Bhoomi.</p>
                <p>– 6 yards by Bhoomi</p>
            ";
            $autoReply->send();
        }

        file_put_contents("debug_log.txt", "Message + Auto-reply sent successfully\n", FILE_APPEND);

        echo json_encode([
            "success" => true,
            "message" => "Your message has been sent successfully! Check the mail"
        ]);
    } catch (Exception $e) {
        file_put_contents("debug_log.txt", "Mailer error: " . $mail->ErrorInfo . "\n", FILE_APPEND);
        echo json_encode([
            "success" => false,
            "message" => "Mailer Error: " . $mail->ErrorInfo
        ]);
    }
    exit;
} else {
    file_put_contents("debug_log.txt", "No POST request\n", FILE_APPEND);
    echo json_encode([
        "success" => false,
        "message" => "Invalid request."
    ]);
}
