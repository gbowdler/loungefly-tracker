/**
 * LoungeFly Tracker - Main Application Logic
 */

// App state
const App = {
    currentTab: 'home',
    deferredPrompt: null,

    /**
     * Initialize the application
     */
    async init() {
        // Register service worker
        this.registerServiceWorker();

        // Setup PWA install prompt
        this.setupInstallPrompt();

        // Load currency setting
        const currency = await Storage.getCurrency();
        UI.setCurrencySymbol(currency);
        UI.updateCurrencyButtons(currency);

        // Setup event listeners
        this.setupEventListeners();

        // Load initial data
        await this.refreshAllData();

        // Check for URL actions (from PWA shortcuts)
        this.handleUrlActions();

        console.log('LoungeFly Tracker initialized');
    },

    /**
     * Register service worker for PWA
     */
    registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('./sw.js')
                .then((registration) => {
                    console.log('Service Worker registered:', registration.scope);

                    // Check for updates
                    registration.addEventListener('updatefound', () => {
                        const newWorker = registration.installing;
                        newWorker.addEventListener('statechange', () => {
                            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                                UI.showToast('Update available! Refresh to update.');
                            }
                        });
                    });
                })
                .catch((error) => {
                    console.log('Service Worker registration failed:', error);
                });
        }
    },

    /**
     * Setup PWA install prompt
     */
    setupInstallPrompt() {
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            this.deferredPrompt = e;

            // Show install button
            const installBtn = document.getElementById('installBtn');
            installBtn.classList.remove('hidden');

            installBtn.addEventListener('click', async () => {
                if (this.deferredPrompt) {
                    this.deferredPrompt.prompt();
                    const { outcome } = await this.deferredPrompt.userChoice;
                    console.log('Install prompt outcome:', outcome);
                    this.deferredPrompt = null;
                    installBtn.classList.add('hidden');
                }
            });
        });

        window.addEventListener('appinstalled', () => {
            console.log('App installed');
            this.deferredPrompt = null;
            document.getElementById('installBtn').classList.add('hidden');
            UI.showToast('App installed successfully!');
        });
    },

    /**
     * Handle URL actions (for PWA shortcuts)
     */
    handleUrlActions() {
        const params = new URLSearchParams(window.location.search);
        const action = params.get('action');

        if (action === 'add-bag') {
            this.switchTab('wishlist');
            setTimeout(() => {
                UI.resetBagForm();
                UI.showModal('bagModal');
            }, 100);
        } else if (action === 'add-code') {
            this.switchTab('codes');
            setTimeout(() => {
                UI.resetCodeForm();
                UI.showModal('codeModal');
            }, 100);
        }

        // Clean URL
        if (action) {
            window.history.replaceState({}, '', '/');
        }
    },

    /**
     * Setup all event listeners
     */
    setupEventListeners() {
        // Navigation tabs
        document.querySelectorAll('.nav-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                this.switchTab(tab.dataset.tab);
            });
        });

        // Bag form
        document.getElementById('addBagBtn').addEventListener('click', () => {
            UI.resetBagForm();
            UI.showModal('bagModal');
        });

        document.getElementById('cancelBagBtn').addEventListener('click', () => {
            UI.hideModal('bagModal');
        });

        document.getElementById('bagForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveBag();
        });

        // Bag search
        document.getElementById('bagSearch').addEventListener('input', (e) => {
            this.filterBags();
        });

        document.getElementById('retailerFilter').addEventListener('change', () => {
            this.filterBags();
        });

        // Price form
        document.getElementById('cancelPriceBtn').addEventListener('click', () => {
            UI.hideModal('priceModal');
        });

        document.getElementById('priceForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.updatePrice();
        });

        // History modal
        document.getElementById('closeHistoryBtn').addEventListener('click', () => {
            UI.hideModal('historyModal');
        });

        // Code form
        document.getElementById('addCodeBtn').addEventListener('click', () => {
            UI.resetCodeForm();
            UI.showModal('codeModal');
        });

        document.getElementById('cancelCodeBtn').addEventListener('click', () => {
            UI.hideModal('codeModal');
        });

        document.getElementById('codeForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveCode();
        });

        // Code search
        document.getElementById('codeSearch').addEventListener('input', () => {
            this.filterCodes();
        });

        document.getElementById('codeRetailerFilter').addEventListener('change', () => {
            this.filterCodes();
        });

        // Settings
        document.getElementById('currencyGBP').addEventListener('click', () => {
            this.setCurrency('GBP');
        });

        document.getElementById('currencyUSD').addEventListener('click', () => {
            this.setCurrency('USD');
        });

        document.getElementById('exportDataBtn').addEventListener('click', () => {
            this.exportData();
        });

        document.getElementById('importDataInput').addEventListener('change', (e) => {
            this.importData(e.target.files[0]);
        });

        document.getElementById('clearDataBtn').addEventListener('click', () => {
            this.clearAllData();
        });

        // Delegated event listeners for dynamic content
        this.setupDelegatedListeners();

        // Close modals on backdrop click
        ['bagModal', 'priceModal', 'historyModal', 'codeModal'].forEach(modalId => {
            document.getElementById(modalId).addEventListener('click', (e) => {
                if (e.target.id === modalId) {
                    UI.hideModal(modalId);
                }
            });
        });
    },

    /**
     * Setup delegated event listeners for dynamic content
     */
    setupDelegatedListeners() {
        // Bags list events
        document.getElementById('bagsList').addEventListener('click', (e) => {
            const target = e.target.closest('button');
            if (!target) return;

            const bagId = parseInt(target.dataset.bagId);

            if (target.classList.contains('edit-bag-btn')) {
                this.editBag(bagId);
            } else if (target.classList.contains('delete-bag-btn')) {
                this.deleteBag(bagId);
            } else if (target.classList.contains('update-price-btn')) {
                this.showUpdatePrice(bagId);
            } else if (target.classList.contains('view-history-btn')) {
                this.showPriceHistory(bagId);
            }
        });

        // Codes list events
        document.getElementById('codesList').addEventListener('click', (e) => {
            const target = e.target.closest('button');
            if (!target) return;

            if (target.classList.contains('copy-code-btn')) {
                this.copyCode(target.dataset.code);
            } else if (target.classList.contains('edit-code-btn')) {
                this.editCode(parseInt(target.dataset.codeId));
            } else if (target.classList.contains('delete-code-btn')) {
                this.deleteCode(parseInt(target.dataset.codeId));
            }
        });

        // Home section clicks
        ['recentlyAdded', 'priceDrops'].forEach(containerId => {
            document.getElementById(containerId).addEventListener('click', (e) => {
                const item = e.target.closest('.recent-item');
                if (item && item.dataset.bagId) {
                    this.switchTab('wishlist');
                    // Scroll to bag card
                    setTimeout(() => {
                        const card = document.querySelector(`[data-bag-id="${item.dataset.bagId}"]`);
                        if (card) {
                            card.scrollIntoView({ behavior: 'smooth', block: 'center' });
                            card.classList.add('ring-2', 'ring-primary');
                            setTimeout(() => card.classList.remove('ring-2', 'ring-primary'), 2000);
                        }
                    }, 100);
                }
            });
        });

        // Active codes preview copy
        document.getElementById('activeCodesPreview').addEventListener('click', (e) => {
            const target = e.target.closest('button');
            if (target && target.classList.contains('copy-code-btn')) {
                this.copyCode(target.dataset.code);
            }
        });
    },

    /**
     * Switch between tabs
     */
    switchTab(tabName) {
        this.currentTab = tabName;

        // Update nav tabs
        document.querySelectorAll('.nav-tab').forEach(tab => {
            if (tab.dataset.tab === tabName) {
                tab.classList.add('text-primary');
                tab.classList.remove('text-gray-400');
            } else {
                tab.classList.remove('text-primary');
                tab.classList.add('text-gray-400');
            }
        });

        // Show/hide sections
        document.querySelectorAll('.tab-content').forEach(section => {
            section.classList.add('hidden');
        });
        document.getElementById(`${tabName}Section`).classList.remove('hidden');

        // Refresh data when switching tabs
        if (tabName === 'home') {
            this.refreshHome();
        } else if (tabName === 'wishlist') {
            this.refreshBags();
        } else if (tabName === 'codes') {
            this.refreshCodes();
        }
    },

    /**
     * Refresh all data
     */
    async refreshAllData() {
        await Promise.all([
            this.refreshHome(),
            this.refreshBags(),
            this.refreshCodes()
        ]);
    },

    /**
     * Refresh home dashboard
     */
    async refreshHome() {
        const currency = await Storage.getCurrency();

        // Stats
        const stats = await Storage.getStats();
        UI.updateStats(stats, currency);

        // Recent bags
        const recentBags = await Storage.getRecentBags(5);
        UI.renderRecentBags(recentBags);

        // Price drops
        const priceDropBags = await Storage.getPriceDropBags();
        UI.renderPriceDrops(priceDropBags);

        // Active codes
        const activeCodes = await Storage.getActiveCodes(3);
        UI.renderActiveCodesPreview(activeCodes);
    },

    /**
     * Refresh bags list
     */
    async refreshBags() {
        const bags = await Storage.getAllBags();

        // Sort by date added (newest first)
        bags.sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded));

        UI.renderBagsList(bags);

        // Update retailer filter
        const retailers = await Storage.getBagRetailers();
        UI.updateRetailerFilter(retailers, 'retailerFilter');
    },

    /**
     * Filter bags based on search and retailer
     */
    async filterBags() {
        const query = document.getElementById('bagSearch').value;
        const retailer = document.getElementById('retailerFilter').value;

        const bags = await Storage.searchBags(query, retailer);
        bags.sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded));

        UI.renderBagsList(bags);
    },

    /**
     * Save bag (add or update)
     */
    async saveBag() {
        const bagId = document.getElementById('bagId').value;
        const productUrl = document.getElementById('bagProductUrl').value.trim();
        const saveBtn = document.getElementById('saveBagBtn');
        const saveText = document.getElementById('saveBagText');
        const saveLoader = document.getElementById('saveBagLoader');

        // Show loading state
        saveBtn.disabled = true;
        saveText.classList.add('hidden');
        saveLoader.classList.remove('hidden');

        try {
            // Auto-fetch image if product URL provided and no image yet
            let imageUrl = document.getElementById('bagImageUrl').value.trim();
            if (productUrl && !imageUrl) {
                try {
                    imageUrl = await ImageFetcher.fetchImageFromUrl(productUrl);
                } catch (e) {
                    console.log('Could not auto-fetch image:', e.message);
                }
            }

            // Auto-detect retailer if not provided
            let retailer = document.getElementById('bagRetailer').value.trim();
            if (!retailer && productUrl) {
                retailer = this.extractRetailerFromUrl(productUrl);
            }
            if (!retailer) {
                retailer = 'Unknown';
            }

            const bagData = {
                name: document.getElementById('bagName').value.trim(),
                imageUrl: imageUrl,
                productUrl: productUrl,
                retailer: retailer,
                tags: document.getElementById('bagTags').value.trim()
            };

            if (bagId) {
                // Update existing bag
                bagData.currentPrice = parseFloat(document.getElementById('bagPrice').value);
                await Storage.updateBag(parseInt(bagId), bagData);
                UI.showToast('Bag updated successfully!');
            } else {
                // Add new bag
                bagData.initialPrice = parseFloat(document.getElementById('bagPrice').value);
                bagData.currentPrice = bagData.initialPrice;
                await Storage.addBag(bagData);
                UI.showToast('Bag added successfully!');
            }

            UI.hideModal('bagModal');
            await this.refreshAllData();
        } catch (error) {
            console.error('Error saving bag:', error);
            UI.showToast('Error saving bag. Please try again.');
        } finally {
            // Reset button state
            saveBtn.disabled = false;
            saveText.classList.remove('hidden');
            saveLoader.classList.add('hidden');
        }
    },

    /**
     * Extract retailer name from URL
     */
    extractRetailerFromUrl(url) {
        try {
            const hostname = new URL(url).hostname.toLowerCase();
            // Remove www. and common TLDs
            let domain = hostname.replace(/^www\./, '').replace(/\.(com|co\.uk|net|org|shop)$/, '');

            // Map common domains to friendly names
            const retailerMap = {
                'loungefly': 'Loungefly',
                'amazon': 'Amazon',
                'amazon.co': 'Amazon',
                'ebay': 'eBay',
                'ebay.co': 'eBay',
                'hottopic': 'Hot Topic',
                'boxlunch': 'BoxLunch',
                'shopdisney': 'Disney Store',
                'disneystore': 'Disney Store',
                'target': 'Target',
                'walmart': 'Walmart',
                'entertainmentearth': 'Entertainment Earth',
                'funko': 'Funko',
                'gamestop': 'GameStop',
                'kohls': "Kohl's",
                'macys': "Macy's",
                'jcpenney': 'JCPenney',
                'zulily': 'Zulily'
            };

            // Check for matches
            for (const [key, name] of Object.entries(retailerMap)) {
                if (domain.includes(key)) {
                    return name;
                }
            }

            // Capitalize first letter of domain as fallback
            return domain.charAt(0).toUpperCase() + domain.slice(1);
        } catch (e) {
            return '';
        }
    },

    /**
     * Edit bag
     */
    async editBag(bagId) {
        const bag = await Storage.getBag(bagId);
        if (bag) {
            UI.populateBagForm(bag);
            UI.showModal('bagModal');
        }
    },

    /**
     * Delete bag
     */
    async deleteBag(bagId) {
        const confirmed = await UI.showConfirm(
            'Delete Bag?',
            'This will permanently delete this bag and its price history.',
            '🗑️'
        );

        if (confirmed) {
            await Storage.deleteBag(bagId);
            UI.showToast('Bag deleted');
            await this.refreshAllData();
        }
    },

    /**
     * Show update price modal
     */
    async showUpdatePrice(bagId) {
        const bag = await Storage.getBag(bagId);
        if (bag) {
            document.getElementById('priceBagId').value = bagId;
            document.getElementById('priceBagName').textContent = bag.name;
            document.getElementById('newPrice').value = bag.currentPrice;
            UI.showModal('priceModal');
        }
    },

    /**
     * Update bag price
     */
    async updatePrice() {
        const bagId = parseInt(document.getElementById('priceBagId').value);
        const newPrice = parseFloat(document.getElementById('newPrice').value);

        try {
            await Storage.updateBagPrice(bagId, newPrice);
            UI.hideModal('priceModal');
            UI.showToast('Price updated!');
            await this.refreshAllData();
        } catch (error) {
            console.error('Error updating price:', error);
            UI.showToast('Error updating price. Please try again.');
        }
    },

    /**
     * Show price history chart
     */
    async showPriceHistory(bagId) {
        const bag = await Storage.getBag(bagId);
        const history = await Storage.getPriceHistory(bagId);

        if (history.length === 0) {
            UI.showToast('No price history available');
            return;
        }

        UI.renderPriceChart(history, bag.name);
        UI.showModal('historyModal');
    },

    /**
     * Refresh codes list
     */
    async refreshCodes() {
        const codes = await Storage.getAllCodes();

        // Sort: non-expired first, then by date added
        codes.sort((a, b) => {
            const aExpired = Storage.isCodeExpired(a);
            const bExpired = Storage.isCodeExpired(b);

            if (aExpired !== bExpired) {
                return aExpired ? 1 : -1;
            }

            return new Date(b.dateAdded) - new Date(a.dateAdded);
        });

        UI.renderCodesList(codes);

        // Update retailer filter
        const retailers = await Storage.getCodeRetailers();
        UI.updateRetailerFilter(retailers, 'codeRetailerFilter');
    },

    /**
     * Filter codes based on search and retailer
     */
    async filterCodes() {
        const query = document.getElementById('codeSearch').value;
        const retailer = document.getElementById('codeRetailerFilter').value;

        const codes = await Storage.searchCodes(query, retailer);

        codes.sort((a, b) => {
            const aExpired = Storage.isCodeExpired(a);
            const bExpired = Storage.isCodeExpired(b);

            if (aExpired !== bExpired) {
                return aExpired ? 1 : -1;
            }

            return new Date(b.dateAdded) - new Date(a.dateAdded);
        });

        UI.renderCodesList(codes);
    },

    /**
     * Save code (add or update)
     */
    async saveCode() {
        const codeId = document.getElementById('codeId').value;
        const codeData = {
            code: document.getElementById('codeText').value.trim().toUpperCase(),
            retailer: document.getElementById('codeRetailer').value.trim(),
            description: document.getElementById('codeDescription').value.trim(),
            expiryDate: document.getElementById('codeExpiry').value || null,
            verified: document.getElementById('codeVerified').checked,
            notes: document.getElementById('codeNotes').value.trim()
        };

        try {
            if (codeId) {
                await Storage.updateCode(parseInt(codeId), codeData);
                UI.showToast('Code updated successfully!');
            } else {
                await Storage.addCode(codeData);
                UI.showToast('Code added successfully!');
            }

            UI.hideModal('codeModal');
            await this.refreshAllData();
        } catch (error) {
            console.error('Error saving code:', error);
            UI.showToast('Error saving code. Please try again.');
        }
    },

    /**
     * Edit code
     */
    async editCode(codeId) {
        const code = await Storage.getCode(codeId);
        if (code) {
            UI.populateCodeForm(code);
            UI.showModal('codeModal');
        }
    },

    /**
     * Delete code
     */
    async deleteCode(codeId) {
        const confirmed = await UI.showConfirm(
            'Delete Code?',
            'This will permanently delete this discount code.',
            '🗑️'
        );

        if (confirmed) {
            await Storage.deleteCode(codeId);
            UI.showToast('Code deleted');
            await this.refreshAllData();
        }
    },

    /**
     * Copy code to clipboard
     */
    async copyCode(code) {
        try {
            await navigator.clipboard.writeText(code);
            UI.showToast(`Copied: ${code}`);
        } catch (error) {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = code;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            UI.showToast(`Copied: ${code}`);
        }
    },

    /**
     * Set currency
     */
    async setCurrency(currency) {
        await Storage.setCurrency(currency);
        UI.setCurrencySymbol(currency);
        UI.updateCurrencyButtons(currency);
        await this.refreshAllData();
        UI.showToast(`Currency set to ${currency}`);
    },

    /**
     * Export data
     */
    async exportData() {
        try {
            const data = await Storage.exportData();
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);

            const a = document.createElement('a');
            a.href = url;
            a.download = `loungefly-tracker-backup-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            UI.showToast('Data exported successfully!');
        } catch (error) {
            console.error('Error exporting data:', error);
            UI.showToast('Error exporting data. Please try again.');
        }
    },

    /**
     * Import data
     */
    async importData(file) {
        if (!file) return;

        const confirmed = await UI.showConfirm(
            'Import Data?',
            'This will replace all existing data with the imported data.',
            '📥'
        );

        if (!confirmed) {
            document.getElementById('importDataInput').value = '';
            return;
        }

        try {
            const text = await file.text();
            await Storage.importData(text);
            document.getElementById('importDataInput').value = '';

            // Reload currency
            const currency = await Storage.getCurrency();
            UI.setCurrencySymbol(currency);
            UI.updateCurrencyButtons(currency);

            await this.refreshAllData();
            UI.showToast('Data imported successfully!');
        } catch (error) {
            console.error('Error importing data:', error);
            UI.showToast('Error importing data. Invalid file format.');
            document.getElementById('importDataInput').value = '';
        }
    },

    /**
     * Clear all data
     */
    async clearAllData() {
        const confirmed = await UI.showConfirm(
            'Clear All Data?',
            'This will permanently delete all bags, price history, and discount codes. This cannot be undone!',
            '⚠️'
        );

        if (confirmed) {
            await Storage.clearAllData();
            await this.refreshAllData();
            UI.showToast('All data cleared');
        }
    }
};

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});

// Make App available globally for debugging
window.App = App;
