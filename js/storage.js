/**
 * LoungeFly Tracker - Storage Layer
 * Uses Dexie.js for IndexedDB management
 */

// Initialize Dexie database
const db = new Dexie('LoungeFlyTrackerDB');

// Define database schema
db.version(1).stores({
    bags: '++id, name, retailer, currentPrice, initialPrice, dateAdded',
    priceHistory: '++id, bagId, price, date',
    discountCodes: '++id, code, retailer, expiryDate, verified, dateAdded',
    settings: 'key'
});

// Storage utility object
const Storage = {
    // ==================
    // BAGS OPERATIONS
    // ==================

    /**
     * Add a new bag to the database
     */
    async addBag(bag) {
        const now = new Date().toISOString();
        const newBag = {
            ...bag,
            currentPrice: parseFloat(bag.currentPrice) || parseFloat(bag.initialPrice),
            initialPrice: parseFloat(bag.initialPrice),
            dateAdded: now
        };

        const bagId = await db.bags.add(newBag);

        // Add initial price to history
        await this.addPriceHistory(bagId, newBag.initialPrice);

        return bagId;
    },

    /**
     * Get all bags
     */
    async getAllBags() {
        return await db.bags.toArray();
    },

    /**
     * Get a single bag by ID
     */
    async getBag(id) {
        return await db.bags.get(id);
    },

    /**
     * Update a bag
     */
    async updateBag(id, updates) {
        return await db.bags.update(id, updates);
    },

    /**
     * Delete a bag and its price history
     */
    async deleteBag(id) {
        await db.priceHistory.where('bagId').equals(id).delete();
        return await db.bags.delete(id);
    },

    /**
     * Search bags by name or retailer
     */
    async searchBags(query, retailerFilter = '') {
        let bags = await this.getAllBags();

        if (query) {
            const lowerQuery = query.toLowerCase();
            bags = bags.filter(bag =>
                bag.name.toLowerCase().includes(lowerQuery) ||
                bag.retailer.toLowerCase().includes(lowerQuery) ||
                (bag.tags && bag.tags.toLowerCase().includes(lowerQuery))
            );
        }

        if (retailerFilter) {
            bags = bags.filter(bag =>
                bag.retailer.toLowerCase() === retailerFilter.toLowerCase()
            );
        }

        return bags;
    },

    /**
     * Get unique retailers from bags
     */
    async getBagRetailers() {
        const bags = await this.getAllBags();
        const retailers = [...new Set(bags.map(bag => bag.retailer))];
        return retailers.sort();
    },

    /**
     * Get recently added bags (last 5)
     */
    async getRecentBags(limit = 5) {
        const bags = await db.bags.orderBy('dateAdded').reverse().limit(limit).toArray();
        return bags;
    },

    /**
     * Get bags with price drops
     */
    async getPriceDropBags() {
        const bags = await this.getAllBags();
        return bags.filter(bag => bag.currentPrice < bag.initialPrice);
    },

    // ==================
    // PRICE HISTORY OPERATIONS
    // ==================

    /**
     * Add price history entry
     */
    async addPriceHistory(bagId, price) {
        const entry = {
            bagId: parseInt(bagId),
            price: parseFloat(price),
            date: new Date().toISOString()
        };
        return await db.priceHistory.add(entry);
    },

    /**
     * Get price history for a bag
     */
    async getPriceHistory(bagId) {
        return await db.priceHistory
            .where('bagId')
            .equals(parseInt(bagId))
            .sortBy('date');
    },

    /**
     * Update bag price and add to history
     */
    async updateBagPrice(bagId, newPrice) {
        const price = parseFloat(newPrice);

        // Update current price
        await db.bags.update(bagId, { currentPrice: price });

        // Add to history
        await this.addPriceHistory(bagId, price);

        return true;
    },

    // ==================
    // DISCOUNT CODES OPERATIONS
    // ==================

    /**
     * Add a new discount code
     */
    async addCode(code) {
        const newCode = {
            ...code,
            verified: code.verified || false,
            dateAdded: new Date().toISOString()
        };
        return await db.discountCodes.add(newCode);
    },

    /**
     * Get all discount codes
     */
    async getAllCodes() {
        return await db.discountCodes.toArray();
    },

    /**
     * Get a single code by ID
     */
    async getCode(id) {
        return await db.discountCodes.get(id);
    },

    /**
     * Update a discount code
     */
    async updateCode(id, updates) {
        return await db.discountCodes.update(id, updates);
    },

    /**
     * Delete a discount code
     */
    async deleteCode(id) {
        return await db.discountCodes.delete(id);
    },

    /**
     * Search codes by retailer
     */
    async searchCodes(query, retailerFilter = '') {
        let codes = await this.getAllCodes();

        if (query) {
            const lowerQuery = query.toLowerCase();
            codes = codes.filter(code =>
                code.code.toLowerCase().includes(lowerQuery) ||
                code.retailer.toLowerCase().includes(lowerQuery) ||
                (code.description && code.description.toLowerCase().includes(lowerQuery))
            );
        }

        if (retailerFilter) {
            codes = codes.filter(code =>
                code.retailer.toLowerCase() === retailerFilter.toLowerCase()
            );
        }

        return codes;
    },

    /**
     * Get unique retailers from codes
     */
    async getCodeRetailers() {
        const codes = await this.getAllCodes();
        const retailers = [...new Set(codes.map(code => code.retailer))];
        return retailers.sort();
    },

    /**
     * Get active (non-expired) codes
     */
    async getActiveCodes(limit = null) {
        const codes = await this.getAllCodes();
        const today = new Date().toISOString().split('T')[0];

        let activeCodes = codes.filter(code =>
            !code.expiryDate || code.expiryDate >= today
        );

        // Sort by date added (newest first)
        activeCodes.sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded));

        if (limit) {
            activeCodes = activeCodes.slice(0, limit);
        }

        return activeCodes;
    },

    /**
     * Check if a code is expired
     */
    isCodeExpired(code) {
        if (!code.expiryDate) return false;
        const today = new Date().toISOString().split('T')[0];
        return code.expiryDate < today;
    },

    // ==================
    // SETTINGS OPERATIONS
    // ==================

    /**
     * Get a setting value
     */
    async getSetting(key, defaultValue = null) {
        const setting = await db.settings.get(key);
        return setting ? setting.value : defaultValue;
    },

    /**
     * Set a setting value
     */
    async setSetting(key, value) {
        return await db.settings.put({ key, value });
    },

    /**
     * Get currency setting
     */
    async getCurrency() {
        return await this.getSetting('currency', 'GBP');
    },

    /**
     * Set currency setting
     */
    async setCurrency(currency) {
        return await this.setSetting('currency', currency);
    },

    // ==================
    // DATA EXPORT/IMPORT
    // ==================

    /**
     * Export all data as JSON
     */
    async exportData() {
        const bags = await this.getAllBags();
        const priceHistory = await db.priceHistory.toArray();
        const codes = await this.getAllCodes();
        const currency = await this.getCurrency();

        return {
            version: '1.0.0',
            exportDate: new Date().toISOString(),
            data: {
                bags,
                priceHistory,
                discountCodes: codes,
                settings: { currency }
            }
        };
    },

    /**
     * Import data from JSON
     */
    async importData(jsonData) {
        try {
            const data = typeof jsonData === 'string' ? JSON.parse(jsonData) : jsonData;

            if (!data.data) {
                throw new Error('Invalid data format');
            }

            // Clear existing data
            await this.clearAllData();

            // Import bags
            if (data.data.bags && data.data.bags.length > 0) {
                await db.bags.bulkAdd(data.data.bags);
            }

            // Import price history
            if (data.data.priceHistory && data.data.priceHistory.length > 0) {
                await db.priceHistory.bulkAdd(data.data.priceHistory);
            }

            // Import discount codes
            if (data.data.discountCodes && data.data.discountCodes.length > 0) {
                await db.discountCodes.bulkAdd(data.data.discountCodes);
            }

            // Import settings
            if (data.data.settings) {
                if (data.data.settings.currency) {
                    await this.setCurrency(data.data.settings.currency);
                }
            }

            return true;
        } catch (error) {
            console.error('Import error:', error);
            throw error;
        }
    },

    /**
     * Clear all data
     */
    async clearAllData() {
        await db.bags.clear();
        await db.priceHistory.clear();
        await db.discountCodes.clear();
        await db.settings.clear();
        return true;
    },

    // ==================
    // STATISTICS
    // ==================

    /**
     * Get dashboard statistics
     */
    async getStats() {
        const bags = await this.getAllBags();

        const totalBags = bags.length;

        const avgPrice = totalBags > 0
            ? bags.reduce((sum, bag) => sum + bag.currentPrice, 0) / totalBags
            : 0;

        const biggestDrop = bags.reduce((maxDrop, bag) => {
            const drop = bag.initialPrice - bag.currentPrice;
            return drop > maxDrop ? drop : maxDrop;
        }, 0);

        return {
            totalBags,
            avgPrice: avgPrice.toFixed(2),
            biggestDrop: biggestDrop.toFixed(2)
        };
    }
};

// Make Storage available globally
window.Storage = Storage;
