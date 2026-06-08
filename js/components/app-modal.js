// Modal Component
Vue.component("app-modal", {
  props: {
    show: Boolean,
    title: String,
  },
  template: `
        <div :class="['modal', { active: show }]">
            <div class="modal-content">
                <div class="modal-header">
                    <h3>{{ title }}</h3>
                </div>
                <slot></slot>
            </div>
        </div>
    `,
  watch: {
    show(newVal) {
      if (newVal) {
        document.body.style.overflow = "hidden";
      } else {
        document.body.style.overflow = "auto";
      }
    },
  },
});
