// Status Badge Component
Vue.component("status-badge", {
  props: {
    item: {
      type: Object,
      required: true,
    },
  },
  computed: {
    status() {
      if (this.item.qty === 0) return "kosong";
      if (this.item.qty < this.item.safety) return "menipis";
      return "aman";
    },
    statusIcon() {
      if (this.status === "kosong") return "✗";
      if (this.status === "menipis") return "⚠️";
      return "✓";
    },
    statusText() {
      if (this.status === "kosong") return "Kosong";
      if (this.status === "menipis") return "Menipis";
      return "Aman";
    },
  },
  template: `
        <span :class="['status-badge', 'status-' + status]">
            {{ statusIcon }} {{ statusText }}
            <div class="tooltip" v-html="item.catatanHTML"></div>
        </span>
    `,
});
