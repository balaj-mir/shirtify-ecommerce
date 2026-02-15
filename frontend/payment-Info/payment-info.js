const API_URL = "http://localhost:5000/api";

// Show/hide payment forms based on method selection
function showForm(method) {
    document.getElementById("bankForm").style.display = "none";
    document.getElementById("easypaisaForm").style.display = "none";
    document.getElementById("jazzcashForm").style.display = "none";

    if (method === "bank") {
        document.getElementById("bankForm").style.display = "block";
    } else if (method === "easypaisa") {
        document.getElementById("easypaisaForm").style.display = "block";
    } else if (method === "jazzcash") {
        document.getElementById("jazzcashForm").style.display = "block";
    }
}

// Handle Payment Form Submission
document.addEventListener('DOMContentLoaded', () => {
    const payBtn = document.querySelector('.btn-pay');
    
    payBtn.addEventListener('click', async (e) => {
        e.preventDefault();

        // Get user and order data
        const user = JSON.parse(localStorage.getItem('user'));
        const currentOrder = JSON.parse(localStorage.getItem('currentOrder'));

        if (!user || !currentOrder) {
            alert('User or order information not found');
            return;
        }

        // Get selected payment method
        const paymentMethod = document.querySelector('input[name="payment"]:checked')?.value;
        
        if (!paymentMethod) {
            alert('Please select a payment method');
            return;
        }

        // Collect payment details based on method
        let paymentDetails = {};

        if (paymentMethod === "bank") {
            const cardNumber = document.querySelector('#bankForm input[type="text"]')?.value;
            const nameOnCard = document.querySelectorAll('#bankForm input[type="text"]')[1]?.value;
            const expiryDate = document.querySelector('#bankForm input[type="month"]')?.value;
            const cvv = document.querySelector('#bankForm input[type="password"]')?.value;

            if (!cardNumber || !nameOnCard || !expiryDate || !cvv) {
                alert('Please fill in all card details');
                return;
            }

            paymentDetails = { cardNumber, nameOnCard, expiryDate, cvv };

        } else if (paymentMethod === "easypaisa") {
            const mobileNumber = document.querySelector('#easypaisaForm input[type="text"]')?.value;
            const accountHolder = document.querySelectorAll('#easypaisaForm input[type="text"]')[1]?.value;

            if (!mobileNumber || !accountHolder) {
                alert('Please fill in all EasyPaisa details');
                return;
            }

            paymentDetails = { mobileNumber, accountHolder };

        } else if (paymentMethod === "jazzcash") {
            const mobileNumber = document.querySelector('#jazzcashForm input[type="text"]')?.value;
            const cnic = document.querySelectorAll('#jazzcashForm input[type="text"]')[1]?.value;

            if (!mobileNumber || !cnic) {
                alert('Please fill in all JazzCash details');
                return;
            }

            paymentDetails = { mobileNumber, cnic };
        }

        try {
            payBtn.disabled = true;
            payBtn.textContent = "Processing...";

            const response = await fetch(`${API_URL}/payments/process`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    orderId: currentOrder._id,
                    userId: user._id,
                    amount: currentOrder.totalAmount,
                    paymentMethod,
                    paymentDetails
                })
            });

            const data = await response.json();

            if (data.success) {
                alert('Payment Successful! Your order has been placed.');
                localStorage.setItem('lastPayment', JSON.stringify(data.payment));
                localStorage.removeItem('cartItems');
                localStorage.removeItem('currentOrder');
                window.location.href = '../orderconformation/orderconfirmation.html';
            } else {
                alert(data.message || 'Payment failed');
            }
        } catch (error) {
            console.error('Payment error:', error);
            alert('Error processing payment. Make sure backend is running.');
        } finally {
            payBtn.disabled = false;
            const amount = currentOrder?.totalAmount || 0;
            payBtn.textContent = `Pay Rs ${amount.toFixed(2)}`;
        }
    });
});
