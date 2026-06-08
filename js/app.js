// Root Vue Instance
new Vue({
  el: "#app",
  data: {
    activePage: "stok", // Page toggle

    // Stock Data
    upbjjList: [],
    kategoriList: [],
    stok: [],

    filterState: {
      upbjj: "",
      kategori: "",
      reorderOnly: false,
    },
    sortBy: "",

    showModal: false,
    modalTitle: "",
    isEditMode: false,

    formData: {},
    errors: {},

    loading: true,

    // Tracking Data
    pengirimanList: [],
    paketList: [],
  },
  computed: {
    availableKategori() {
      if (!this.filterState.upbjj) return [];
      return [...new Set(this.stok.filter((item) => item.upbjj === this.filterState.upbjj).map((item) => item.kategori))];
    },
    filteredStok() {
      let result = this.stok;

      // Filter by UPBJJ
      if (this.filterState.upbjj) {
        result = result.filter((item) => item.upbjj === this.filterState.upbjj);
      }

      // Filter by Kategori (dependent)
      if (this.filterState.kategori) {
        result = result.filter((item) => item.kategori === this.filterState.kategori);
      }

      // Filter reorder alert
      if (this.filterState.reorderOnly) {
        result = result.filter((item) => item.qty < item.safety || item.qty === 0);
      }

      // Sorting
      if (this.sortBy) {
        result = [...result].sort((a, b) => {
          switch (this.sortBy) {
            case "judul":
              return a.judul.localeCompare(b.judul);
            case "judul-desc":
              return b.judul.localeCompare(a.judul);
            case "qty":
              return a.qty - b.qty;
            case "qty-desc":
              return b.qty - a.qty;
            case "harga":
              return a.harga - b.harga;
            case "harga-desc":
              return b.harga - a.harga;
            default:
              return 0;
          }
        });
      }

      return result;
    },
  },
  methods: {
    async loadData() {
      try {
        this.loading = true;
        await DataService.init();
        this.upbjjList = DataService.getUpbjjList();
        this.kategoriList = DataService.getKategoriList();
        this.stok = DataService.getStok();
        this.pengirimanList = DataService.getPengirimanList();
        this.paketList = DataService.getPaketList();
      } catch (error) {
        alert("Gagal memuat data: " + error.message);
      } finally {
        this.loading = false;
      }
    },

    getEmptyForm() {
      return {
        id: "new",
        kode: "",
        judul: "",
        kategori: "",
        upbjj: "",
        lokasiRak: "",
        harga: 0,
        qty: 0,
        safety: 0,
        catatanHTML: "",
      };
    },

    openAddModal() {
      this.isEditMode = false;
      this.formData = this.getEmptyForm();
      this.errors = {};
      this.modalTitle = "Tambah Bahan Ajar Baru";
      this.showModal = true;
    },

    handleEdit(item) {
      this.isEditMode = true;
      this.formData = { ...item };
      this.errors = {};
      this.modalTitle = "Edit Bahan Ajar";
      this.showModal = true;
    },

    closeModal() {
      this.showModal = false;
      this.formData = this.getEmptyForm();
      this.errors = {};
    },

    validateForm() {
      this.errors = {};
      let isValid = true;

      if (!this.formData.kode) {
        this.errors.kode = "Kode MK harus diisi";
        isValid = false;
      }

      if (!this.formData.judul) {
        this.errors.judul = "Judul harus diisi";
        isValid = false;
      }

      // Check duplicate kode (only for add mode)
      if (!this.isEditMode && DataService.checkDuplicateKode(this.formData.kode)) {
        this.errors.kode = "Kode MK sudah ada";
        isValid = false;
      }

      return isValid;
    },

    handleSave() {
      if (!this.validateForm()) return;

      if (this.isEditMode) {
        // Update
        DataService.updateStok(this.formData.kode, this.formData);
        this.stok = DataService.getStok();
        alert("Data berhasil diupdate!");
      } else {
        // Add new
        DataService.addStok(this.formData);
        this.stok = DataService.getStok();
        alert("Data berhasil ditambahkan!");
      }

      this.closeModal();
    },

    handleDelete(kode) {
      DataService.deleteStok(kode);
      this.stok = DataService.getStok();
      alert("Data berhasil dihapus!");
    },

    handleFilterChange(filters) {
      this.filterState = filters;
    },

    handleSortChange(sortValue) {
      this.sortBy = sortValue;
    },

    handleReorderToggle(value) {
      this.filterState.reorderOnly = value;
    },

    handleResetFilters() {
      this.filterState = {
        upbjj: "",
        kategori: "",
        reorderOnly: false,
      };
      this.sortBy = "";
    },
  },
  mounted() {
    this.loadData();
  },
});
