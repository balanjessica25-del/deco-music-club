/* ==========================================================================
   DECO MUSIC CLUB - CAPOLIVERI - ISOLA D'ELBA
   Interactive Application Script
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

    // DOM Elements - Modals
    const openInfoBtn = document.getElementById('openInfoBtn');
    const priceListModal = document.getElementById('priceListModal');
    const closePriceList = document.getElementById('closePriceList');

    const openBookingBtn = document.getElementById('openBookingBtn');
    const bookingModal = document.getElementById('bookingModal');
    const closeBooking = document.getElementById('closeBooking');

    // DOM Elements - Wizard Screens
    const screen1 = document.getElementById('screen1');
    const screen2 = document.getElementById('screen2');
    const screen3 = document.getElementById('screen3');

    // Stepper Indicators
    const stepInd1 = document.getElementById('stepInd1');
    const stepInd2 = document.getElementById('stepInd2');
    const stepInd3 = document.getElementById('stepInd3');
    const line1 = document.getElementById('line1');
    const line2 = document.getElementById('line2');

    // Form Inputs & Buttons
    const tableNameInput = document.getElementById('tableNameInput');
    const phoneInput = document.getElementById('phoneInput');
    const gotoStep2Btn = document.getElementById('gotoStep2Btn');

    const totalPeopleInput = document.getElementById('totalPeople');
    const adultPeopleInput = document.getElementById('adultPeople');
    const peopleCountBadge = document.getElementById('peopleCountBadge');
    const minSpendBadge = document.getElementById('minSpendBadge');

    const currentTotalDisplay = document.getElementById('currentTotalDisplay');
    const requiredMinDisplay = document.getElementById('requiredMinDisplay');
    const summaryPeople = document.getElementById('summaryPeople');
    const validationFeedback = document.getElementById('validationFeedback');

    const backToStep1Btn = document.getElementById('backToStep1Btn');
    const gotoStep3Btn = document.getElementById('gotoStep3Btn');

    // Summary Elements (Screen 3)
    const sumName = document.getElementById('sumName');
    const sumPhone = document.getElementById('sumPhone');
    const sumPeople = document.getElementById('sumPeople');
    const sumAdults = document.getElementById('sumAdults');
    const sumBottlesList = document.getElementById('sumBottlesList');
    const sumTotalCost = document.getElementById('sumTotalCost');
    const directMailtoBtn = document.getElementById('directMailtoBtn');

    // Price Config per Bottle
    const BOTTLE_PRICES = {
        'qtyAbsolut': { name: 'Vodka Absolut', price: 140 },
        'qtyTanqueray': { name: 'Tanqueray', price: 140 },
        'qtyGreyGoose': { name: 'Grey Goose', price: 200 },
        'qtyProsecco': { name: 'Prosecco', price: 60 },
        'qtyHendricks': { name: 'Gin Hendricks', price: 200 },
        'qtyGinMare': { name: 'Gin Mare', price: 200 }
    };

    // State Variables
    let currentStep = 1;
    let selectedBottles = {};

    // --------------------------------------------------------------------------
    // 1. Modal Navigation & Triggers
    // --------------------------------------------------------------------------

    // Open Price List
    openInfoBtn.addEventListener('click', () => {
        priceListModal.classList.remove('hidden');
    });

    // Close Price List
    closePriceList.addEventListener('click', () => {
        priceListModal.classList.add('hidden');
    });

    // Open Booking Wizard from Price List
    openBookingBtn.addEventListener('click', () => {
        priceListModal.classList.add('hidden');
        resetWizard();
        bookingModal.classList.remove('hidden');
    });

    // Close Booking Wizard
    closeBooking.addEventListener('click', () => {
        bookingModal.classList.add('hidden');
    });

    // Close modals on clicking overlay backdrop
    window.addEventListener('click', (e) => {
        if (e.target === priceListModal) priceListModal.classList.add('hidden');
        if (e.target === bookingModal) bookingModal.classList.add('hidden');
    });

    // --------------------------------------------------------------------------
    // 2. Wizard Stepper Navigation Logic
    // --------------------------------------------------------------------------

    function showStep(stepNumber) {
        currentStep = stepNumber;

        // Hide all screens
        screen1.classList.remove('active-screen');
        screen1.classList.add('hidden-screen');
        screen2.classList.remove('active-screen');
        screen2.classList.add('hidden-screen');
        screen3.classList.remove('active-screen');
        screen3.classList.add('hidden-screen');

        // Reset Stepper CSS classes
        stepInd1.classList.remove('active');
        stepInd2.classList.remove('active');
        stepInd3.classList.remove('active');
        line1.classList.remove('active');
        line2.classList.remove('active');

        if (stepNumber === 1) {
            screen1.classList.remove('hidden-screen');
            screen1.classList.add('active-screen');
            stepInd1.classList.add('active');
        } else if (stepNumber === 2) {
            screen2.classList.remove('hidden-screen');
            screen2.classList.add('active-screen');
            stepInd1.classList.add('active');
            stepInd2.classList.add('active');
            line1.classList.add('active');
            calculateMinSpend();
        } else if (stepNumber === 3) {
            screen3.classList.remove('hidden-screen');
            screen3.classList.add('active-screen');
            stepInd1.classList.add('active');
            stepInd2.classList.add('active');
            stepInd3.classList.add('active');
            line1.classList.add('active');
            line2.classList.add('active');
            renderSummaryScreen();
        }
    }

    function resetWizard() {
        tableNameInput.value = '';
        phoneInput.value = '';
        totalPeopleInput.value = 5;
        adultPeopleInput.value = 5;
        
        // Reset quantities
        Object.keys(BOTTLE_PRICES).forEach(id => {
            const input = document.getElementById(id);
            if (input) input.value = 0;
        });

        showStep(1);
    }

    // --------------------------------------------------------------------------
    // 3. Step 1 -> Step 2 Validation
    // --------------------------------------------------------------------------
    gotoStep2Btn.addEventListener('click', () => {
        const nameVal = tableNameInput.value.trim();
        const phoneVal = phoneInput.value.trim();

        if (!nameVal) {
            alert('Per favore, inserisci a che nome fare il tavolo.');
            tableNameInput.focus();
            return;
        }

        if (!phoneVal) {
            alert('Per favore, inserisci un numero di telefono di riferimento.');
            phoneInput.focus();
            return;
        }

        showStep(2);
    });

    backToStep1Btn.addEventListener('click', () => {
        showStep(1);
    });

    // --------------------------------------------------------------------------
    // 4. Quantity Controls & Calculation (Min 40€ per person)
    // --------------------------------------------------------------------------

    document.querySelectorAll('.btn-qty').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const targetId = e.currentTarget.getAttribute('data-target');
            const input = document.getElementById(targetId);
            if (!input) return;

            let currentQty = parseInt(input.value) || 0;

            if (e.currentTarget.classList.contains('plus')) {
                if (currentQty < 5) currentQty++;
            } else if (e.currentTarget.classList.contains('minus')) {
                if (currentQty > 0) currentQty--;
            }

            input.value = currentQty;
            calculateMinSpend();
        });
    });

    totalPeopleInput.addEventListener('input', calculateMinSpend);
    adultPeopleInput.addEventListener('input', calculateMinSpend);

    function calculateMinSpend() {
        let totalPeople = parseInt(totalPeopleInput.value) || 1;
        if (totalPeople < 1) {
            totalPeople = 1;
            totalPeopleInput.value = 1;
        }

        let adultPeople = parseInt(adultPeopleInput.value) || 0;
        if (adultPeople > totalPeople) {
            adultPeople = totalPeople;
            adultPeopleInput.value = totalPeople;
        }

        // Rule: 40 euro minimum spend per person
        const requiredMinSpend = totalPeople * 40;

        // Calculate selected bottles total
        let currentTotalSpend = 0;
        selectedBottles = {};

        Object.keys(BOTTLE_PRICES).forEach(id => {
            const qtyInput = document.getElementById(id);
            const qty = parseInt(qtyInput.value) || 0;
            if (qty > 0) {
                const config = BOTTLE_PRICES[id];
                selectedBottles[config.name] = {
                    qty: qty,
                    unitPrice: config.price,
                    totalPrice: qty * config.price
                };
                currentTotalSpend += (qty * config.price);
            }
        });

        // Update UI displays
        peopleCountBadge.innerText = totalPeople;
        minSpendBadge.innerText = requiredMinSpend + ' €';
        requiredMinDisplay.innerText = requiredMinSpend + ' €';
        summaryPeople.innerText = totalPeople;
        currentTotalDisplay.innerText = currentTotalSpend + ' €';

        // Validation rule check
        if (currentTotalSpend < requiredMinSpend) {
            const missing = requiredMinSpend - currentTotalSpend;
            validationFeedback.className = 'validation-msg invalid';
            validationFeedback.innerHTML = `⚠️ Mancano <strong>${missing} €</strong> per raggiungere la spesa minima del tavolo.`;
            gotoStep3Btn.disabled = true;
            gotoStep3Btn.classList.add('disabled-btn');
        } else {
            validationFeedback.className = 'validation-msg valid';
            validationFeedback.innerHTML = `✓ Spesa minima raggiunta! Puoi proseguire con la prenotazione.`;
            gotoStep3Btn.disabled = false;
            gotoStep3Btn.classList.remove('disabled-btn');
        }
    }

    // --------------------------------------------------------------------------
    // 5. Step 2 -> Step 3 Confirmation & Instant Background Email Dispatch
    // --------------------------------------------------------------------------

    gotoStep3Btn.addEventListener('click', () => {
        if (!gotoStep3Btn.disabled) {
            sendInstantEmailToAdmin();
            showStep(3);
        }
    });

    function sendInstantEmailToAdmin() {
        const nameVal = tableNameInput.value.trim();
        const phoneVal = phoneInput.value.trim();
        const totalPeople = totalPeopleInput.value;
        const adultPeople = adultPeopleInput.value;

        let totalCost = 0;
        let bottlesTextSummary = [];

        Object.keys(selectedBottles).forEach(bName => {
            const item = selectedBottles[bName];
            totalCost += item.totalPrice;
            bottlesTextSummary.push(`${item.qty}x ${bName} (${item.totalPrice}€)`);
        });

        const fullMessageText = 
`PRENOTAZIONE TAVOLO DECO MUSIC CLUB
Capoliveri - Isola d'Elba

Nome Tavolo: ${nameVal}
Telefono Referente: ${phoneVal}
Totale Persone: ${totalPeople} (${adultPeople} Maggiorenni)

Bottiglie Ordinate:
${bottlesTextSummary.join('\n')}

Spesa Totale Tavolo: ${totalCost} €`;

        // 1. Invio istantaneo diretto tramite StaticForms API
        fetch("https://api.staticforms.xyz/submit", {
            method: "POST",
            headers: { 
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({
                email: "balanjessica25@gmail.com",
                subject: "🍾 PRENOTAZIONE TAVOLO DECO CLUB - " + nameVal,
                name: nameVal,
                phone: phoneVal,
                message: fullMessageText
            })
        })
        .then(res => res.json())
        .then(data => console.log('StaticForms status:', data))
        .catch(err => console.log('StaticForms error:', err));

        // 2. Invio parallelo via FormSubmit AJAX API
        fetch("https://formsubmit.co/ajax/balanjessica25@gmail.com", {
            method: "POST",
            headers: { 
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({
                _subject: "🍾 PRENOTAZIONE TAVOLO DECO CLUB - " + nameVal,
                _captcha: "false",
                Riepilogo_Tavolo: fullMessageText
            })
        }).catch(err => console.log('FormSubmit error:', err));
    }

    function renderSummaryScreen() {
        const nameVal = tableNameInput.value.trim();
        const phoneVal = phoneInput.value.trim();
        const totalPeople = totalPeopleInput.value;
        const adultPeople = adultPeopleInput.value;

        sumName.innerText = nameVal;
        sumPhone.innerText = phoneVal;
        sumPeople.innerText = totalPeople;
        sumAdults.innerText = adultPeople;

        // Render bottles list
        sumBottlesList.innerHTML = '';
        let totalCost = 0;
        let bottlesTextSummary = [];

        Object.keys(selectedBottles).forEach(bName => {
            const item = selectedBottles[bName];
            totalCost += item.totalPrice;
            
            const li = document.createElement('li');
            li.innerHTML = `<strong>${item.qty}x</strong> ${bName} (${item.totalPrice} €)`;
            sumBottlesList.appendChild(li);

            bottlesTextSummary.push(`  - ${item.qty}x ${bName} = ${item.totalPrice}€`);
        });

        sumTotalCost.innerText = totalCost + ' €';

        // Prepara il testo del riepilogo da salvare
        const now = new Date();
        const dataOra = now.toLocaleDateString('it-IT') + ' ' + now.toLocaleTimeString('it-IT');

        const riepilogoTesto = 
`===================================================
  PRENOTAZIONE TAVOLO - DECO MUSIC CLUB
  Capoliveri - Isola d'Elba
===================================================
  Data: ${dataOra}

  Nome Tavolo:      ${nameVal}
  Telefono:         ${phoneVal}
  Totale Persone:   ${totalPeople}
  Maggiorenni:      ${adultPeople}

  Bottiglie Ordinate:
${bottlesTextSummary.join('\n')}

  SPESA TOTALE:     ${totalCost} €
===================================================
`;

        // Configura pulsante "INVIA RIEPILOGO"
        const sendBtn = document.getElementById('sendSummaryBtn');
        const statusMsg = document.getElementById('sendStatusMsg');

        if (sendBtn) {
            // Rimuove vecchi listener clonando il nodo
            const newBtn = sendBtn.cloneNode(true);
            sendBtn.parentNode.replaceChild(newBtn, sendBtn);

            newBtn.addEventListener('click', () => {
                // Invia in background via FormSubmit (invisibile al cliente)
                fetch("https://formsubmit.co/ajax/balanjessica25@gmail.com", {
                    method: "POST",
                    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                    body: JSON.stringify({
                        _subject: `🍾 PRENOTAZIONE TAVOLO - ${nameVal} - DECO MUSIC CLUB`,
                        _captcha: "false",
                        Riepilogo: riepilogoTesto
                    })
                }).catch(() => {});

                // Aggiorna UI del pulsante senza mostrare nulla di strano al cliente
                newBtn.classList.add('sent');
                newBtn.innerText = '✓ INVIATO!';
            });
        }
    }

});
