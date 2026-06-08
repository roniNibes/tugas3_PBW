// DO Tracking Main Component
Vue.component("do-tracking", {
  props: {
    pengirimanList: Array,
    paketList: Array,
  },
  data() {
    return {
      activeTab: "search",
      trackingResults: {},
      searchQuery: "",
      searchAttempted: false,

      formDO: {
        nim: "",
        nama: "",
        ekspedisi: "",
        tanggalKirim: "",
        paket: "",
        total: 0,
      },

      journeyForm: {
        waktu: "",
        keterangan: "",
      },

      errors: {},
      selectedDO: null,
      showJourneyModal: false,
      allTracking: {},
    };
  },
  computed: {
    generatedDONumber() {
      return DataService.generateNextDONumber();
    },
    selectedPaket() {
      if (!this.formDO.paket) return null;
      return this.paketList.find((p) => p.kode === this.formDO.paket);
    },
    selectedTrackingData() {
      if (!this.selectedDO) return null;
      return this.allTracking[this.selectedDO];
    },
  },
  methods: {
    formatCurrency(amount) {
      return "Rp " + amount.toLocaleString("id-ID");
    },

    formatDate(dateStr) {
      const date = new Date(dateStr);
      const months = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
      return date.getDate() + " " + months[date.getMonth()] + " " + date.getFullYear();
    },

    formatDateTime(dateTimeStr) {
      return dateTimeStr;
    },

    getExpedisiName(kode) {
      const exp = this.pengirimanList.find((e) => e.kode === kode);
      return exp ? exp.nama : kode;
    },

    getStatusClass(status) {
      if (status === "Selesai" || status === "Diterima") return "status-success";
      if (status === "Dalam Perjalanan") return "status-warning";
      if (status === "Diproses") return "status-info";
      return "status-default";
    },

    // ========== SEARCH HANDLERS ==========

    handleSearchKeydown(event) {
      if (event.key === "Enter") {
        this.performSearch();
      } else if (event.key === "Escape") {
        this.clearSearch();
      }
    },

    performSearch() {
      if (!this.searchQuery.trim()) {
        alert("Masukkan nomor DO atau NIM untuk dicari");
        return;
      }

      this.trackingResults = DataService.searchTracking(this.searchQuery.trim());
      this.searchAttempted = true;

      if (Object.keys(this.trackingResults).length > 0) {
        // Auto-select first result
        this.selectedDO = Object.keys(this.trackingResults)[0];
      }
    },

    clearSearch() {
      this.searchQuery = "";
      this.trackingResults = {};
      this.searchAttempted = false;
      this.selectedDO = null;
    },

    quickSearch(doNumber) {
      this.searchQuery = doNumber;
      this.performSearch();
      this.activeTab = "search";
    },

    // ========== FORM HANDLERS ==========

    onPaketChange() {
      if (this.selectedPaket) {
        this.formDO.total = this.selectedPaket.harga;
      } else {
        this.formDO.total = 0;
      }
    },

    setToday() {
      const today = new Date();
      const year = today.getFullYear();
      const month = String(today.getMonth() + 1).padStart(2, "0");
      const day = String(today.getDate()).padStart(2, "0");
      this.formDO.tanggalKirim = `${year}-${month}-${day}`;
    },

    validateForm() {
      this.errors = {};
      let isValid = true;

      if (!this.formDO.nim || this.formDO.nim.length < 5) {
        this.errors.nim = "NIM harus diisi minimal 5 karakter";
        isValid = false;
      }

      if (!this.formDO.nama || this.formDO.nama.length < 3) {
        this.errors.nama = "Nama harus diisi minimal 3 karakter";
        isValid = false;
      }

      if (!this.formDO.ekspedisi) {
        this.errors.ekspedisi = "Ekspedisi harus dipilih";
        isValid = false;
      }

      if (!this.formDO.paket) {
        this.errors.paket = "Paket harus dipilih";
        isValid = false;
      }

      if (!this.formDO.tanggalKirim) {
        this.errors.tanggalKirim = "Tanggal kirim harus diisi";
        isValid = false;
      }

      return isValid;
    },

    createDO() {
      if (!this.validateForm()) return;

      const newDO = {
        nomorDO: this.generatedDONumber,
        nim: this.formDO.nim,
        nama: this.formDO.nama,
        status: "Diproses",
        ekspedisi: this.formDO.ekspedisi,
        tanggalKirim: this.formDO.tanggalKirim,
        paket: this.formDO.paket,
        total: this.formDO.total,
        perjalanan: [
          {
            waktu: new Date().toLocaleString("id-ID"),
            keterangan: `DO dibuat - Menunggu pengambilan oleh ${this.getExpedisiName(this.formDO.ekspedisi)}`,
          },
        ],
      };

      DataService.addTracking(this.generatedDONumber, newDO);
      this.allTracking = DataService.getTracking();

      alert(`✓ Delivery Order ${this.generatedDONumber} berhasil dibuat!`);

      // Reset form
      this.resetForm();

      // Switch to search tab
      this.searchQuery = this.generatedDONumber;
      this.activeTab = "search";
      this.performSearch();
    },

    resetForm() {
      this.formDO = {
        nim: "",
        nama: "",
        ekspedisi: "",
        tanggalKirim: "",
        paket: "",
        total: 0,
      };
      this.errors = {};
    },

    // ========== JOURNEY HANDLERS ==========

    openJourneyModal() {
      if (!this.selectedDO) {
        alert("Pilih DO terlebih dahulu");
        return;
      }
      this.journeyForm = {
        waktu: new Date().toLocaleString("id-ID"),
        keterangan: "",
      };
      this.showJourneyModal = true;
    },

    closeJourneyModal() {
      this.showJourneyModal = false;
      this.journeyForm = {
        waktu: "",
        keterangan: "",
      };
    },

    addJourneyEntry() {
      if (!this.journeyForm.keterangan.trim()) {
        alert("Keterangan tidak boleh kosong");
        return;
      }

      const entry = {
        waktu: this.journeyForm.waktu || new Date().toLocaleString("id-ID"),
        keterangan: this.journeyForm.keterangan,
      };

      DataService.addJourneyEntry(this.selectedDO, entry);
      this.allTracking = DataService.getTracking();

      alert("Riwayat perjalanan berhasil ditambahkan");
      this.closeJourneyModal();
    },

    // ========== LIFECYCLE ==========

    mounted() {
      this.setToday();
    },
  },
  mounted() {
    this.allTracking = DataService.getTracking();
    this.setToday();
  },
  template: `
        <div class="do-tracking">
            <!-- Tab Navigation -->
            <div class="tab-container">
                <button 
                    :class="['tab-btn', { active: activeTab === 'search' }]"
                    @click="activeTab = 'search'">
                    🔍 Lacak DO
                </button>
                <button 
                    :class="['tab-btn', { active: activeTab === 'create' }]"
                    @click="activeTab = 'create'">
                    ➕ Buat DO Baru
                </button>
            </div>

            <!-- Search Tab -->
            <div v-show="activeTab === 'search'" class="tab-content">
                <div class="search-form-group">
                    <label>Cari Nomor DO atau NIM</label>
                    <input 
                        type="text" 
                        v-model="searchQuery" 
                        placeholder="Masukkan Nomor DO atau NIM"
                        @keydown="handleSearchKeydown"
                        class="search-input"
                    >
                    <small class="help-text">Tekan Enter untuk cari, Esc untuk reset</small>
                </div>

                <!-- Search Results -->
                <div v-if="searchAttempted && Object.keys(trackingResults).length === 0" class="empty-state">
                    <div class="empty-icon">📦</div>
                    <h3>Data tidak ditemukan</h3>
                    <p>Nomor DO atau NIM yang Anda cari tidak ada dalam sistem</p>
                </div>

                <div v-if="Object.keys(trackingResults).length > 0" class="tracking-container">
                    <!-- Result List -->
                    <div class="tracking-list">
                        <h3>Hasil Pencarian ({{ Object.keys(trackingResults).length }} ditemukan)</h3>
                        <div class="do-list-items">
                            <div 
                                v-for="(data, doNumber) in trackingResults"
                                :key="doNumber"
                                :class="['do-item', { active: selectedDO === doNumber }]"
                                @click="selectedDO = doNumber">
                                <div class="do-item-header">
                                    <strong>{{ doNumber }}</strong>
                                    <span :class="['status-badge', getStatusClass(data.status)]">
                                        {{ data.status }}
                                    </span>
                                </div>
                                <div class="do-item-body">
                                    <div>{{ data.nama }} ({{ data.nim }})</div>
                                    <div class="do-item-meta">
                                        {{ getExpedisiName(data.ekspedisi) }} • {{ formatDate(data.tanggalKirim) }}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Detail View -->
                    <div v-if="selectedTrackingData" class="tracking-detail">
                        <h3>Detail Pengiriman</h3>
                        
                        <div class="info-grid">
                            <div class="info-card">
                                <div class="info-label">Nomor DO</div>
                                <div class="info-value">{{ selectedDO }}</div>
                            </div>
                            <div class="info-card">
                                <div class="info-label">NIM</div>
                                <div class="info-value">{{ selectedTrackingData.nim }}</div>
                            </div>
                            <div class="info-card">
                                <div class="info-label">Nama Penerima</div>
                                <div class="info-value">{{ selectedTrackingData.nama }}</div>
                            </div>
                            <div class="info-card">
                                <div class="info-label">Ekspedisi</div>
                                <div class="info-value">{{ getExpedisiName(selectedTrackingData.ekspedisi) }}</div>
                            </div>
                            <div class="info-card">
                                <div class="info-label">Tanggal Kirim</div>
                                <div class="info-value">{{ formatDate(selectedTrackingData.tanggalKirim) }}</div>
                            </div>
                            <div class="info-card">
                                <div class="info-label">Total Harga</div>
                                <div class="info-value">{{ formatCurrency(selectedTrackingData.total) }}</div>
                            </div>
                        </div>

                        <div class="status-section">
                            <h4>Status Pengiriman</h4>
                            <span :class="['status-badge-large', getStatusClass(selectedTrackingData.status)]">
                                {{ selectedTrackingData.status }}
                            </span>
                        </div>

                        <div class="timeline-section">
                            <h4>Riwayat Perjalanan</h4>
                            <div class="timeline">
                                <div v-for="(item, index) in selectedTrackingData.perjalanan" 
                                     :key="index" 
                                     class="timeline-item">
                                    <div class="timeline-dot"></div>
                                    <div class="timeline-content">
                                        <div class="timeline-time">{{ item.waktu }}</div>
                                        <div class="timeline-text">{{ item.keterangan }}</div>
                                    </div>
                                </div>
                            </div>

                            <button class="btn btn-primary" @click="openJourneyModal">
                                ➕ Tambah Status Perjalanan
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Create Tab -->
            <div v-show="activeTab === 'create'" class="tab-content">
                <form class="do-form" @submit.prevent="createDO">
                    <div class="form-group">
                        <label>Nomor DO *</label>
                        <input 
                            type="text" 
                            :value="generatedDONumber" 
                            disabled
                            class="input-disabled"
                        >
                        <small class="help-text">Nomor DO otomatis ter-generate</small>
                    </div>

                    <div class="form-row">
                        <div class="form-group">
                            <label>NIM *</label>
                            <input 
                                type="text" 
                                v-model="formDO.nim" 
                                placeholder="Masukkan NIM"
                                required
                            >
                            <span class="error-text" v-if="errors.nim">{{ errors.nim }}</span>
                        </div>

                        <div class="form-group">
                            <label>Nama Lengkap *</label>
                            <input 
                                type="text" 
                                v-model="formDO.nama" 
                                placeholder="Masukkan nama lengkap"
                                required
                            >
                            <span class="error-text" v-if="errors.nama">{{ errors.nama }}</span>
                        </div>
                    </div>

                    <div class="form-row">
                        <div class="form-group">
                            <label>Ekspedisi *</label>
                            <select v-model="formDO.ekspedisi" required>
                                <option value="">Pilih Ekspedisi</option>
                                <option v-for="exp in pengirimanList" :key="exp.kode" :value="exp.kode">
                                    {{ exp.nama }}
                                </option>
                            </select>
                            <span class="error-text" v-if="errors.ekspedisi">{{ errors.ekspedisi }}</span>
                        </div>

                        <div class="form-group">
                            <label>Tanggal Kirim *</label>
                            <div class="date-input-group">
                                <input 
                                    type="date" 
                                    v-model="formDO.tanggalKirim" 
                                    required
                                >
                                <button type="button" class="btn btn-small btn-secondary" @click="setToday">
                                    Hari Ini
                                </button>
                            </div>
                            <span class="error-text" v-if="errors.tanggalKirim">{{ errors.tanggalKirim }}</span>
                        </div>
                    </div>

                    <div class="form-group">
                        <label>Paket Bahan Ajar *</label>
                        <select v-model="formDO.paket" @change="onPaketChange" required>
                            <option value="">Pilih Paket</option>
                            <option v-for="pak in paketList" :key="pak.kode" :value="pak.kode">
                                {{ pak.kode }} - {{ pak.nama }}
                            </option>
                        </select>
                        <span class="error-text" v-if="errors.paket">{{ errors.paket }}</span>
                    </div>

                    <!-- Package Details -->
                    <div v-if="selectedPaket" class="package-details">
                        <h4>📦 Detail Paket</h4>
                        <div class="package-info">
                            <div class="package-row">
                                <span class="label">Kode Paket:</span>
                                <span class="value">{{ selectedPaket.kode }}</span>
                            </div>
                            <div class="package-row">
                                <span class="label">Nama Paket:</span>
                                <span class="value">{{ selectedPaket.nama }}</span>
                            </div>
                            <div class="package-row">
                                <span class="label">Isi Paket:</span>
                                <span class="value">{{ selectedPaket.isi.join(', ') }}</span>
                            </div>
                            <div class="package-row highlight">
                                <span class="label">Total Harga:</span>
                                <span class="value">{{ formatCurrency(selectedPaket.harga) }}</span>
                            </div>
                        </div>
                    </div>

                    <div class="form-group">
                        <label>Total Harga</label>
                        <input 
                            type="text" 
                            :value="formatCurrency(formDO.total)" 
                            disabled
                            class="input-disabled"
                        >
                    </div>

                    <div class="form-actions">
                        <button type="submit" class="btn btn-success">
                            ✓ Buat Delivery Order
                        </button>
                        <button type="button" class="btn btn-secondary" @click="resetForm">
                            ↺ Reset Form
                        </button>
                    </div>
                </form>
            </div>

            <!-- DO List Section -->
            <div v-if="Object.keys(allTracking).length > 0" class="section-card">
                <h3>Daftar Delivery Order ({{ Object.keys(allTracking).length }} DO)</h3>
                <div class="do-list">
                    <div v-for="(data, doNumber) in allTracking" 
                         :key="doNumber" 
                         class="do-item"
                         @click="quickSearch(doNumber)">
                        <div class="do-item-header">
                            <strong>{{ doNumber }}</strong>
                            <span :class="['status-badge-small', getStatusClass(data.status)]">
                                {{ data.status }}
                            </span>
                        </div>
                        <div class="do-item-body">
                            <div>{{ data.nama }} ({{ data.nim }})</div>
                            <div class="do-item-meta">
                                {{ getExpedisiName(data.ekspedisi) }} • {{ formatDate(data.tanggalKirim) }} • {{ formatCurrency(data.total) }}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Journey Modal -->
            <div :class="['modal', { active: showJourneyModal }]">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>Tambah Status Perjalanan</h3>
                    </div>

                    <div class="form-group">
                        <label>Waktu *</label>
                        <input 
                            type="text" 
                            v-model="journeyForm.waktu"
                            placeholder="Contoh: 2025-08-26 15:30:00"
                        >
                    </div>

                    <div class="form-group">
                        <label>Keterangan *</label>
                        <textarea 
                            v-model="journeyForm.keterangan"
                            placeholder="Masukkan keterangan status perjalanan"
                            rows="3"
                        ></textarea>
                    </div>

                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" @click="closeJourneyModal">
                            Batal
                        </button>
                        <button type="button" class="btn btn-success" @click="addJourneyEntry">
                            Simpan Status
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `,
});
