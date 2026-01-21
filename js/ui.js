/**
 * LoungeFly Tracker - UI Rendering Functions
 */

const UI = {
    // Currency symbol based on setting
    currencySymbol: '£',

    /**
     * Set currency symbol
     */
    setCurrencySymbol(currency) {
        this.currencySymbol = currency === 'USD' ? '$' : '£';
    },

    /**
     * Format price with currency
     */
    formatPrice(price) {
        return `${this.currencySymbol}${parseFloat(price).toFixed(2)}`;
    },

    /**
     * Show toast notification
     */
    showToast(message, duration = 3000) {
        const toast = document.getElementById('toast');
        const toastMessage = document.getElementById('toastMessage');

        toastMessage.textContent = message;
        toast.classList.add('toast-show');

        setTimeout(() => {
            toast.classList.remove('toast-show');
        }, duration);
    },

    /**
     * Get price indicator based on price change
     */
    getPriceIndicator(currentPrice, initialPrice) {
        if (currentPrice < initialPrice) {
            return '<span class="price-indicator text-green-500" title="Price dropped">🟢</span>';
        } else if (currentPrice > initialPrice) {
            return '<span class="price-indicator text-red-500" title="Price increased">🔴</span>';
        }
        return '<span class="price-indicator text-gray-400" title="Price unchanged">⚪</span>';
    },

    /**
     * Render a bag card
     */
    renderBagCard(bag) {
        const priceIndicator = this.getPriceIndicator(bag.currentPrice, bag.initialPrice);
        const imageHtml = bag.imageUrl
            ? `<img src="${this.escapeHtml(bag.imageUrl)}" alt="${this.escapeHtml(bag.name)}" class="bag-image" onerror="this.outerHTML='<div class=\\'bag-image-placeholder\\'>👜</div>'">`
            : '<div class="bag-image-placeholder">👜</div>';

        return `
            <div class="bag-card bg-white rounded-xl p-4 shadow-sm" data-bag-id="${bag.id}">
                <div class="flex gap-4">
                    ${imageHtml}
                    <div class="flex-1 min-w-0">
                        <h3 class="font-semibold text-gray-800 truncate">${this.escapeHtml(bag.name)}</h3>
                        <p class="text-sm text-gray-500">${this.escapeHtml(bag.retailer)}</p>
                        <div class="flex items-center gap-2 mt-1">
                            <span class="text-lg font-bold text-primary">${this.formatPrice(bag.currentPrice)}</span>
                            ${priceIndicator}
                        </div>
                        ${bag.initialPrice !== bag.currentPrice ? `<p class="text-xs text-gray-400">Was: ${this.formatPrice(bag.initialPrice)}</p>` : ''}
                    </div>
                </div>
                ${bag.tags ? `<p class="text-xs text-gray-400 mt-2 truncate">${this.escapeHtml(bag.tags)}</p>` : ''}
                <div class="flex gap-2 mt-3">
                    ${bag.productUrl ? `<a href="${this.escapeHtml(bag.productUrl)}" target="_blank" rel="noopener" class="flex-1 py-2 text-center bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-600 text-sm font-medium transition-all">🔗 Website</a>` : ''}
                    <button class="update-price-btn flex-1 py-2 bg-green-100 hover:bg-green-200 rounded-lg text-green-600 text-sm font-medium transition-all" data-bag-id="${bag.id}">
                        Update Price
                    </button>
                    <button class="view-history-btn p-2 bg-blue-100 hover:bg-blue-200 rounded-lg text-blue-600 text-sm transition-all" data-bag-id="${bag.id}" title="Price History">
                        📊
                    </button>
                    <button class="edit-bag-btn p-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-600 text-sm transition-all" data-bag-id="${bag.id}" title="Edit">
                        ✏️
                    </button>
                    <button class="delete-bag-btn p-2 bg-red-100 hover:bg-red-200 rounded-lg text-red-600 text-sm transition-all" data-bag-id="${bag.id}" title="Delete">
                        🗑️
                    </button>
                </div>
            </div>
        `;
    },

    /**
     * Render bags list
     */
    renderBagsList(bags, containerId = 'bagsList') {
        const container = document.getElementById(containerId);

        if (bags.length === 0) {
            container.innerHTML = `
                <div class="text-center py-12">
                    <div class="text-6xl mb-4">👜</div>
                    <p class="text-gray-500">No bags yet - add your first LoungeFly!</p>
                </div>
            `;
            return;
        }

        container.innerHTML = bags.map(bag => this.renderBagCard(bag)).join('');
    },

    /**
     * Render recent bags (mini cards)
     */
    renderRecentBags(bags) {
        const container = document.getElementById('recentlyAdded');

        if (bags.length === 0) {
            container.innerHTML = '<p class="text-gray-400 text-sm text-center py-4">No bags added yet</p>';
            return;
        }

        container.innerHTML = bags.map(bag => {
            const imageHtml = bag.imageUrl
                ? `<img src="${this.escapeHtml(bag.imageUrl)}" alt="" class="recent-item-image" onerror="this.outerHTML='<div class=\\'recent-item-placeholder\\'>👜</div>'">`
                : '<div class="recent-item-placeholder">👜</div>';

            return `
                <div class="recent-item cursor-pointer" data-bag-id="${bag.id}">
                    ${imageHtml}
                    <div class="flex-1 min-w-0">
                        <p class="font-medium text-gray-800 text-sm truncate">${this.escapeHtml(bag.name)}</p>
                        <p class="text-xs text-gray-500">${this.formatPrice(bag.currentPrice)}</p>
                    </div>
                </div>
            `;
        }).join('');
    },

    /**
     * Render price drops
     */
    renderPriceDrops(bags) {
        const container = document.getElementById('priceDrops');

        if (bags.length === 0) {
            container.innerHTML = '<p class="text-gray-400 text-sm text-center py-4">No price drops detected</p>';
            return;
        }

        container.innerHTML = bags.slice(0, 5).map(bag => {
            const drop = bag.initialPrice - bag.currentPrice;
            const dropPercent = ((drop / bag.initialPrice) * 100).toFixed(0);

            return `
                <div class="recent-item cursor-pointer" data-bag-id="${bag.id}">
                    <div class="recent-item-placeholder bg-green-500">📉</div>
                    <div class="flex-1 min-w-0">
                        <p class="font-medium text-gray-800 text-sm truncate">${this.escapeHtml(bag.name)}</p>
                        <p class="text-xs text-green-600">-${this.formatPrice(drop)} (${dropPercent}% off)</p>
                    </div>
                </div>
            `;
        }).join('');
    },

    /**
     * Render a discount code card
     */
    renderCodeCard(code) {
        const isExpired = Storage.isCodeExpired(code);
        const expiryText = code.expiryDate
            ? `Expires: ${new Date(code.expiryDate).toLocaleDateString()}`
            : 'No expiry';

        return `
            <div class="code-card bg-white rounded-xl p-4 shadow-sm ${isExpired ? 'expired' : ''}" data-code-id="${code.id}">
                <div class="flex items-start justify-between gap-3">
                    <div class="flex-1 min-w-0">
                        <div class="flex items-center gap-2 mb-1">
                            <span class="code-text text-lg text-primary">${this.escapeHtml(code.code)}</span>
                            ${code.verified ? '<span class="text-green-500 text-sm" title="Verified">✓</span>' : ''}
                            ${isExpired ? '<span class="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">Expired</span>' : ''}
                        </div>
                        <p class="text-sm font-medium text-gray-800">${this.escapeHtml(code.retailer)}</p>
                        ${code.description ? `<p class="text-sm text-gray-500">${this.escapeHtml(code.description)}</p>` : ''}
                        <p class="text-xs text-gray-400 mt-1">${expiryText}</p>
                        ${code.notes ? `<p class="text-xs text-gray-400 mt-1 italic">${this.escapeHtml(code.notes)}</p>` : ''}
                    </div>
                    <button class="copy-code-btn p-2 bg-primary/10 hover:bg-primary/20 rounded-lg text-primary transition-all" data-code="${this.escapeHtml(code.code)}" title="Copy code">
                        📋
                    </button>
                </div>
                <div class="flex gap-2 mt-3">
                    <button class="edit-code-btn flex-1 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-600 text-sm font-medium transition-all" data-code-id="${code.id}">
                        Edit
                    </button>
                    <button class="delete-code-btn flex-1 py-2 bg-red-100 hover:bg-red-200 rounded-lg text-red-600 text-sm font-medium transition-all" data-code-id="${code.id}">
                        Delete
                    </button>
                </div>
            </div>
        `;
    },

    /**
     * Render codes list grouped by retailer
     */
    renderCodesList(codes, containerId = 'codesList') {
        const container = document.getElementById(containerId);

        if (codes.length === 0) {
            container.innerHTML = `
                <div class="text-center py-12">
                    <div class="text-6xl mb-4">🏷️</div>
                    <p class="text-gray-500">No discount codes yet - add one!</p>
                </div>
            `;
            return;
        }

        // Group by retailer
        const grouped = codes.reduce((acc, code) => {
            const retailer = code.retailer || 'Other';
            if (!acc[retailer]) acc[retailer] = [];
            acc[retailer].push(code);
            return acc;
        }, {});

        // Sort retailers alphabetically
        const sortedRetailers = Object.keys(grouped).sort();

        container.innerHTML = sortedRetailers.map(retailer => `
            <div class="mb-4">
                <h3 class="text-sm font-semibold text-gray-600 mb-2 px-1">${this.escapeHtml(retailer)}</h3>
                <div class="space-y-3">
                    ${grouped[retailer].map(code => this.renderCodeCard(code)).join('')}
                </div>
            </div>
        `).join('');
    },

    /**
     * Render active codes preview (for home dashboard)
     */
    renderActiveCodesPreview(codes) {
        const container = document.getElementById('activeCodesPreview');

        if (codes.length === 0) {
            container.innerHTML = '<p class="text-gray-400 text-sm text-center py-4">No active codes</p>';
            return;
        }

        container.innerHTML = codes.map(code => `
            <div class="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                <div class="flex-1 min-w-0">
                    <span class="code-text text-sm text-primary">${this.escapeHtml(code.code)}</span>
                    <p class="text-xs text-gray-500 truncate">${this.escapeHtml(code.retailer)} - ${this.escapeHtml(code.description || 'No description')}</p>
                </div>
                <button class="copy-code-btn p-1 text-gray-400 hover:text-primary transition-all" data-code="${this.escapeHtml(code.code)}">
                    📋
                </button>
            </div>
        `).join('');
    },

    /**
     * Update retailer filter dropdown
     */
    updateRetailerFilter(retailers, selectId) {
        const select = document.getElementById(selectId);
        const currentValue = select.value;

        // Keep first option (All Retailers)
        select.innerHTML = '<option value="">All Retailers</option>';

        retailers.forEach(retailer => {
            const option = document.createElement('option');
            option.value = retailer;
            option.textContent = retailer;
            select.appendChild(option);
        });

        // Restore previous selection if still exists
        if (currentValue && retailers.includes(currentValue)) {
            select.value = currentValue;
        }
    },

    /**
     * Update stats on home dashboard
     */
    updateStats(stats, currency) {
        const symbol = currency === 'USD' ? '$' : '£';
        document.getElementById('statTotalBags').textContent = stats.totalBags;
        document.getElementById('statAvgPrice').textContent = `${symbol}${stats.avgPrice}`;
        document.getElementById('statBiggestDrop').textContent = `${symbol}${stats.biggestDrop}`;
    },

    /**
     * Render price history chart
     */
    renderPriceChart(history, bagName) {
        const ctx = document.getElementById('priceChart').getContext('2d');

        // Destroy existing chart if exists
        if (window.priceChartInstance) {
            window.priceChartInstance.destroy();
        }

        const labels = history.map(h => {
            const date = new Date(h.date);
            return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
        });

        const prices = history.map(h => h.price);

        window.priceChartInstance = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Price',
                    data: prices,
                    borderColor: '#ec4899',
                    backgroundColor: 'rgba(236, 72, 153, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.3,
                    pointBackgroundColor: '#ec4899',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        backgroundColor: '#1f2937',
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        padding: 10,
                        displayColors: false,
                        callbacks: {
                            label: (context) => `${this.currencySymbol}${context.parsed.y.toFixed(2)}`
                        }
                    }
                },
                scales: {
                    x: {
                        grid: {
                            display: false
                        },
                        ticks: {
                            font: {
                                size: 10
                            }
                        }
                    },
                    y: {
                        beginAtZero: false,
                        grid: {
                            color: '#f3f4f6'
                        },
                        ticks: {
                            callback: (value) => `${this.currencySymbol}${value}`,
                            font: {
                                size: 10
                            }
                        }
                    }
                }
            }
        });

        document.getElementById('historyBagName').textContent = bagName;
    },

    /**
     * Show modal
     */
    showModal(modalId) {
        const modal = document.getElementById(modalId);
        modal.classList.remove('hidden');
        modal.classList.add('flex');
        modal.querySelector('div').classList.add('modal-enter');
    },

    /**
     * Hide modal
     */
    hideModal(modalId) {
        const modal = document.getElementById(modalId);
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    },

    /**
     * Show confirm dialog
     */
    showConfirm(title, message, icon = '⚠️') {
        return new Promise((resolve) => {
            document.getElementById('confirmTitle').textContent = title;
            document.getElementById('confirmMessage').textContent = message;
            document.getElementById('confirmIcon').textContent = icon;

            const dialog = document.getElementById('confirmDialog');
            dialog.classList.remove('hidden');
            dialog.classList.add('flex');

            const handleConfirm = (confirmed) => {
                dialog.classList.add('hidden');
                dialog.classList.remove('flex');
                document.getElementById('confirmOk').removeEventListener('click', onConfirm);
                document.getElementById('confirmCancel').removeEventListener('click', onCancel);
                resolve(confirmed);
            };

            const onConfirm = () => handleConfirm(true);
            const onCancel = () => handleConfirm(false);

            document.getElementById('confirmOk').addEventListener('click', onConfirm);
            document.getElementById('confirmCancel').addEventListener('click', onCancel);
        });
    },

    /**
     * Reset bag form
     */
    resetBagForm() {
        document.getElementById('bagForm').reset();
        document.getElementById('bagId').value = '';
        document.getElementById('bagModalTitle').textContent = 'Add New Bag';
    },

    /**
     * Populate bag form for editing
     */
    populateBagForm(bag) {
        document.getElementById('bagId').value = bag.id;
        document.getElementById('bagName').value = bag.name;
        document.getElementById('bagImageUrl').value = bag.imageUrl || '';
        document.getElementById('bagProductUrl').value = bag.productUrl || '';
        document.getElementById('bagPrice').value = bag.currentPrice;
        document.getElementById('bagRetailer').value = bag.retailer;
        document.getElementById('bagTags').value = bag.tags || '';
        document.getElementById('bagModalTitle').textContent = 'Edit Bag';
    },

    /**
     * Reset code form
     */
    resetCodeForm() {
        document.getElementById('codeForm').reset();
        document.getElementById('codeId').value = '';
        document.getElementById('codeModalTitle').textContent = 'Add Discount Code';
    },

    /**
     * Populate code form for editing
     */
    populateCodeForm(code) {
        document.getElementById('codeId').value = code.id;
        document.getElementById('codeText').value = code.code;
        document.getElementById('codeRetailer').value = code.retailer;
        document.getElementById('codeDescription').value = code.description || '';
        document.getElementById('codeExpiry').value = code.expiryDate || '';
        document.getElementById('codeVerified').checked = code.verified || false;
        document.getElementById('codeNotes').value = code.notes || '';
        document.getElementById('codeModalTitle').textContent = 'Edit Discount Code';
    },

    /**
     * Update currency button states
     */
    updateCurrencyButtons(currency) {
        const gbpBtn = document.getElementById('currencyGBP');
        const usdBtn = document.getElementById('currencyUSD');

        if (currency === 'GBP') {
            gbpBtn.classList.add('border-primary', 'bg-primary/10', 'text-primary');
            gbpBtn.classList.remove('border-gray-200', 'text-gray-600');
            usdBtn.classList.remove('border-primary', 'bg-primary/10', 'text-primary');
            usdBtn.classList.add('border-gray-200', 'text-gray-600');
        } else {
            usdBtn.classList.add('border-primary', 'bg-primary/10', 'text-primary');
            usdBtn.classList.remove('border-gray-200', 'text-gray-600');
            gbpBtn.classList.remove('border-primary', 'bg-primary/10', 'text-primary');
            gbpBtn.classList.add('border-gray-200', 'text-gray-600');
        }
    },

    /**
     * Escape HTML to prevent XSS
     */
    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
};

// Make UI available globally
window.UI = UI;

/**
 * Image Fetcher - Auto-grab product images from URLs
 * Uses CORS proxy and meta tag extraction
 */
const ImageFetcher = {
    // CORS proxy (allorigins.win - free and reliable)
    corsProxy: 'https://api.allorigins.win/raw?url=',

    /**
     * Fetch product image from URL
     */
    async fetchImageFromUrl(productUrl) {
        try {
            if (!productUrl || !productUrl.trim()) {
                throw new Error('Please enter a product URL first');
            }

            // Encode the URL
            const encodedUrl = encodeURIComponent(productUrl);
            const proxyUrl = `${this.corsProxy}${encodedUrl}`;

            // Fetch the page through proxy
            const response = await fetch(proxyUrl);

            if (!response.ok) {
                throw new Error('Failed to fetch page');
            }

            const html = await response.text();

            // Try to extract image from various meta tags
            const imageUrl = this.extractImageFromHtml(html, productUrl);

            if (!imageUrl) {
                throw new Error('Could not find product image on page');
            }

            return imageUrl;

        } catch (error) {
            console.error('Image fetch error:', error);
            throw error;
        }
    },

    /**
     * Extract image URL from HTML
     */
    extractImageFromHtml(html, baseUrl) {
        // Create a temporary parser
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');

        // Priority order for finding images:
        // 1. Open Graph image (og:image)
        let imageUrl = doc.querySelector('meta[property="og:image"]')?.content;

        // 2. Twitter card image
        if (!imageUrl) {
            imageUrl = doc.querySelector('meta[name="twitter:image"]')?.content;
        }

        // 3. Product schema image
        if (!imageUrl) {
            const schemaScript = doc.querySelector('script[type="application/ld+json"]');
            if (schemaScript) {
                try {
                    const schema = JSON.parse(schemaScript.textContent);
                    if (Array.isArray(schema)) {
                        const product = schema.find(s => s['@type'] === 'Product');
                        imageUrl = product?.image || product?.image?.[0];
                    } else {
                        imageUrl = schema.image || schema.image?.[0];
                    }
                } catch (e) {
                    // Ignore JSON parse errors
                }
            }
        }

        // 4. First product image in content
        if (!imageUrl) {
            const mainImage = doc.querySelector('img[src*="product"], img[class*="product"], main img, article img, .product img');
            imageUrl = mainImage?.src;
        }

        // Make URL absolute if it's relative
        if (imageUrl && !imageUrl.startsWith('http')) {
            try {
                const base = new URL(baseUrl);
                imageUrl = new URL(imageUrl, base.origin).href;
            } catch (e) {
                // If URL construction fails, return as is
            }
        }

        return imageUrl;
    }
};

// Make ImageFetcher available globally
window.ImageFetcher = ImageFetcher;
