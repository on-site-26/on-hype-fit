let cart = [];
const JURADOS_CREDITO = 4.99;

function showTab(tabId, btn) {
    document.querySelectorAll('.container').forEach(c => c.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.getElementById(tabId).classList.add('active');
    btn.classList.add('active');
}

function addToCart(name, price) {
    const existingItem = cart.find(item => item.name === name);
    if(existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ name, price, quantity: 1 });
    }
    updateCartCount();
    document.getElementById('choiceModal').style.display = 'flex';
}

function updateCartCount() { 
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cart-count').innerText = totalItems; 
}

function closeChoice() { document.getElementById('choiceModal').style.display = 'none'; }
function closeCart() { document.getElementById('cartModal').style.display = 'none'; }

function openCart() {
    closeChoice();
    const list = document.getElementById('cart-items-list');
    const footer = document.getElementById('cart-footer');
    list.innerHTML = "";
    
    if (cart.length === 0) {
        list.innerHTML = "<p>Carrinho vazio.</p>";
        footer.classList.add('hidden');
    } else {
        cart.forEach((item, index) => {
            list.innerHTML += `
                <div class="cart-item">
                    <div>
                        <strong>${item.name}</strong><br>
                        R$ ${(item.price * item.quantity).toFixed(2)}
                    </div>
                    <div style="display:flex; align-items:center;">
                        <input type="number" class="qty-input" value="${item.quantity}" min="1" max="20" onchange="updateQty(${index}, this.value)">
                        <button class="remove-text" onclick="removeItem(${index})">Remover item</button>
                    </div>
                </div>`;
        });
        footer.classList.remove('hidden');
        updateTotalDisplay();
        handlePaymentChange();
    }
    document.getElementById('cartModal').style.display = 'flex';
}

function updateQty(index, value) {
    let val = parseInt(value);
    if(val < 1) val = 1;
    if(val > 20) val = 20;
    cart[index].quantity = val;
    updateCartCount();
    openCart();
}

function removeItem(index) {
    cart.splice(index, 1);
    updateCartCount();
    openCart();
}

function updateTotalDisplay() {
    let total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const method = document.getElementById('payment-method').value;
    const inst = document.getElementById('installments').value;

    if (method === 'Cartão de Crédito' && inst === '2') {
        total += JURADOS_CREDITO;
    }
    
    document.getElementById('cart-total-value').innerText = total.toFixed(2);
}

function handlePaymentChange() {
    const method = document.getElementById('payment-method').value;
    
    document.getElementById('pix-info').classList.toggle('hidden', method !== 'Pix');
    document.getElementById('credit-info').classList.toggle('hidden', method !== 'Cartão de Crédito');
    document.getElementById('debit-info').classList.toggle('hidden', method !== 'Cartão de Débito');
    document.getElementById('cash-field').classList.toggle('hidden', method !== 'Dinheiro');
    
    updateTotalDisplay();
}

function toggleDelivery() {
    const isDelivery = document.getElementById('delivery-method').value === 'delivery';
    document.getElementById('address-fields').classList.toggle('hidden', !isDelivery);
}

function finishOrder() {
    const name = document.getElementById('user-name').value;
    const contact = document.getElementById('user-contact').value;
    
    if(!name || !contact) { alert("Por favor, preencha seu nome e contato!"); return; }

    const phone = "5599991583550";
    const method = document.getElementById('payment-method').value;
    const delivery = document.getElementById('delivery-method').value;
    let total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    let message = `📝 *PEDIDO - ${name.toUpperCase()}*\n`;
    message += `📞 *CONTATO:* ${contact}\n\n`;
    message += `*ITENS:*\n`;
    cart.forEach(item => message += `- ${item.quantity}x ${item.name} (R$ ${(item.price * item.quantity).toFixed(2)})\n`);

    if (method === 'Cartão de Crédito') {
        const inst = document.getElementById('installments').value;
        if(inst === '2') {
            total += JURADOS_CREDITO;
            message += `\n💳 *Pagamento:* Crédito 2x (Juros: R$ 4,99)`;
        } else {
            message += `\n💳 *Pagamento:* Crédito à vista`;
        }
    } else if (method === 'Cartão de Débito') {
        const approx = document.getElementById('debit-contactless').value;
        message += `\n💳 *Pagamento:* Débito (Aproximação: ${approx})`;
    } else {
        message += `\n💳 *Pagamento:* ${method}`;
        if(method === 'Pix') message += `\n(Chave: owsarstore23@gmail.com)`;
        if(method === 'Dinheiro') {
            const troco = document.getElementById('cash-change').value;
            message += troco ? ` (Troco para R$ ${troco})` : ` (Sem troco)`;
        }
    }

    message += `\n💰 *TOTAL FINAL:* R$ ${total.toFixed(2)}`;
    message += `\n📍 *ENTREGA:* ${delivery === 'delivery' ? 'Entrega em casa' : 'Retirada'}`;
    
    if (delivery === 'delivery') {
        message += `\n🏠 *ENDEREÇO:* ${document.getElementById('end-rua').value}, ${document.getElementById('end-bairro').value}`;
    }

    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank');
}