<?php
// razorpay/index.php

// Include the Razorpay PHP library
require('razorpay-php/Razorpay.php');
use Razorpay\Api\Api;

// Initialize Razorpay with your key and secret
$api_key = 'rzp_test_kXFXF8rCgidqau';
$api_secret = 's8SRf1vqU2sXYTGzj6QvWftJ';

$orderId = null;
$orderData = null;
$error = null;

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: ../checkout.html');
    exit;
}

$orderId = htmlspecialchars($_POST['orderId'] ?? '');
$orderDataJson = $_POST['orderData'] ?? '';
$orderData = json_decode($orderDataJson, true);
if (!$orderId || !$orderData) {
    $error = "Invalid data received.";
    header('Location: ../checkout.html?error=invalid_data');
    exit;
}

// Get the order ID
$order_id = $orderId;
$order = $orderData;

// Calculate the total amount
$total = $orderData ? (($orderData['totals']['total'] ?? $orderData['totals']) * 100) : 0;

// Create Razorpay order
    $api = new Api($api_key, $api_secret);
    $razorpayOrder = $api->order->create([
        'receipt' => $orderId,
        'amount' => $total,
        'currency' => 'INR'
    ]);
    $order_id = $razorpayOrder['id'];

// Extract customer details
$name = $orderData['customer']['firstName'] . ' ' . $orderData['customer']['lastName'];
$email = $orderData['customer']['email'];
$phone = $orderData['customer']['phone'];

// Set your callback URL
$callback_url = "../success.html";

$isCancelled = isset($_GET['cancelled']) && $_GET['cancelled'] === 'true';

?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Processing Payment - 6 Yards by Bhoomi</title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <style>
        body {
            font-family: Arial, sans-serif;
            background: #f4f4f4;
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
            margin: 0;
        }
        .container {
            background: white;
            padding: 40px;
            border-radius: 10px;
            box-shadow: 0 0 10px rgba(0,0,0,0.1);
            text-align: center;
        }
        .spinner {
            width: 50px;
            height: 50px;
            border: 5px solid #f3f3f3;
            border-top: 5px solid #d4af37;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin: 20px auto;
        }
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
        button {
            background: #5c1a1b;
            color: white;
            border: none;
            padding: 10px 20px;
            border-radius: 5px;
            cursor: pointer;
            margin-top: 20px;
        }
        button:hover {
            background: #d4af37;
        }
    </style>
</head>
<body>
    <div class="container">
        <div id="processingContent">
            <h2>Processing Payment...</h2>
            <p>Please wait while we redirect you to the payment gateway.</p>
            <div class="spinner"></div>
            <p>Please do not close this window.</p>
        </div>
        <div id="cancelledContent" style="display: none;">
            <h2>Payment Cancelled</h2>
            <p>Your payment has been cancelled.</p>
            <div style="font-size: 50px; color: #dc3545; margin: 20px auto;">
                <i class="fas fa-times-circle"></i>
            </div>
            <p>You can try again from the checkout page.</p>
            <button onclick="window.location.href='../checkout.html'">Go back to Checkout</button>
        </div>
    </div>

    <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
    <script>
        document.addEventListener('DOMContentLoaded', function() {
            // Start payment after 3 seconds
            setTimeout(function() {
                startPayment();
            }, 3000);

            // Show cancelled content after 4 seconds
            setTimeout(function() {
                document.getElementById('processingContent').style.display = 'none';
                document.getElementById('cancelledContent').style.display = 'block';
            }, 4000);
        });

        function startPayment() {
            var options = {
                key: "<?php echo $api_key; ?>",
                amount: <?php echo $total; ?>,
                currency: "INR",
                name: "6 Yards By Bhoomi",
                description: "Payment for your order",
                image: "https://6yardstrial.cirantaacademy.com/images/logo1.png",
                order_id: "<?php echo $order_id; ?>",
                prefill: {
                    name: "<?php echo $name; ?>",
                    email: "<?php echo $email; ?>",
                    contact: "<?php echo $phone; ?>"
                },
                theme: {
                    color: "#f8f5f0"
                },
                callback_url: "<?php echo $callback_url; ?>"
            };
            var rzp = new Razorpay(options);

            rzp.open();

        }
    </script>
</body>
</html>


