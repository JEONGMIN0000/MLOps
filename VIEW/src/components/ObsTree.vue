<!-- ObsTree.vue (Vue 3 + Vite) -->
<template>
  <div class="obs-tree">
    <TreeNode
      v-for="node in tree"
      :key="node.id"
      :node="node"
      :checked-set="checkedSet"
      :expanded-set="expandedSet"
      @toggle-expand="toggleExpand"
      @toggle-check="toggleCheck"
    />
  </div>
</template>

<script setup>
import { computed, reactive, watch } from "vue";

/**
 * props
 *  - obsList: [{obscd, obsnm, obstype}, ...]
 *  - v-model: modelValue (선택된 obscd 배열)
 */
const props = defineProps({
  obsList: { type: Array, required: true },
  modelValue: { type: Array, default: () => [] },
  groupLabel: {
    type: Object,
    default: () => ({
      rf: "강우",
      wl: "수위",
      met: "기상",
      dam: "댐",
      other: "기타",
    }),
  },
});

const emit = defineEmits(["update:modelValue"]);

// ---- checked / expanded state
const checkedSet = reactive(new Set(props.modelValue));
watch(
  () => props.modelValue,
  (v) => {
    checkedSet.clear();
    (v ?? []).forEach((x) => checkedSet.add(x));
  }
);

const expandedSet = reactive(new Set()); // 열린 group id 저장

// ---- tree build
function groupKey(obstype) {
  return props.groupLabel[obstype] ? obstype : "other";
}

function buildTree(list) {
  const map = new Map();

  for (const o of list) {
    const gk = groupKey(o.obstype);
    if (!map.has(gk)) map.set(gk, []);
    map.get(gk).push(o);
  }

  for (const arr of map.values()) {
    arr.sort((a, b) => String(a.obsnm).localeCompare(String(b.obsnm), "ko"));
  }

  const root = [];
  for (const [gk, arr] of map.entries()) {
    root.push({
      id: `group:${gk}`,
      label: props.groupLabel[gk] ?? gk,
      type: "group",
      children: arr.map((o) => ({
        id: `leaf:${o.obscd}`,
        code: o.obscd,
        label: o.obsnm,
        type: "leaf",
        children: [],
      })),
    });
  }

  const order = ["rf", "met", "wl", "dam", "other"];
  root.sort((a, b) => order.indexOf(a.id.split(":")[1]) - order.indexOf(b.id.split(":")[1]));

  // 기본: 그룹은 펼친 상태
  for (const n of root) expandedSet.add(n.id);

  return root;
}

const tree = computed(() => buildTree(props.obsList));

// ---- check helpers
function groupChecked(node) {
  const total = node.children.length;
  const checked = node.children.filter((c) => checkedSet.has(c.code)).length;
  return total > 0 && checked === total;
}

function groupIndeterminate(node) {
  const total = node.children.length;
  const checked = node.children.filter((c) => checkedSet.has(c.code)).length;
  return checked > 0 && checked < total;
}

function setLeaf(code, value) {
  if (value) checkedSet.add(code);
  else checkedSet.delete(code);
}

function toggleCheck(node) {
  if (node.type === "leaf") {
    setLeaf(node.code, !checkedSet.has(node.code));
  } else {
    const target = !groupChecked(node);
    for (const c of node.children) setLeaf(c.code, target);
  }
  emit("update:modelValue", Array.from(checkedSet));
}

function toggleExpand(nodeId) {
  if (expandedSet.has(nodeId)) expandedSet.delete(nodeId);
  else expandedSet.add(nodeId);
}

// ---- local component: TreeNode
const TreeNode = {
  name: "TreeNode",
  props: {
    node: { type: Object, required: true },
    checkedSet: { type: Object, required: true },
    expandedSet: { type: Object, required: true },
  },
  emits: ["toggle-expand", "toggle-check"],
  setup(p, { emit }) {
    const isGroup = computed(() => p.node.type === "group");
    const expanded = computed(() => p.expandedSet.has(p.node.id));

    const checked = computed(() => {
      if (p.node.type === "leaf") return p.checkedSet.has(p.node.code);
      const total = p.node.children.length;
      const c = p.node.children.filter((x) => p.checkedSet.has(x.code)).length;
      return total > 0 && c === total;
    });

    const indeterminate = computed(() => {
      if (p.node.type !== "group") return false;
      const total = p.node.children.length;
      const c = p.node.children.filter((x) => p.checkedSet.has(x.code)).length;
      return c > 0 && c < total;
    });

    const onExpandClick = () => emit("toggle-expand", p.node.id);
    const onCheckClick = () => emit("toggle-check", p.node);

    return { isGroup, expanded, checked, indeterminate, onExpandClick, onCheckClick };
  },
  template: `
    <div class="node">
      <div class="row">
        <button v-if="isGroup" class="expander" type="button" @click="onExpandClick">
          <span class="box">{{ expanded ? "−" : "+" }}</span>
        </button>
        <span v-else class="expander spacer"></span>

        <label class="check">
          <input
            type="checkbox"
            :checked="checked"
            :indeterminate.prop="indeterminate"
            @change="onCheckClick"
          />
          <span class="label">{{ node.label }}</span>
        </label>
      </div>

      <div v-if="isGroup && expanded" class="children">
        <TreeNode
          v-for="child in node.children"
          :key="child.id"
          :node="child"
          :checked-set="checkedSet"
          :expanded-set="expandedSet"
          @toggle-expand="$emit('toggle-expand', $event)"
          @toggle-check="$emit('toggle-check', $event)"
        />
      </div>
    </div>
  `,
  components: {}, // 재귀는 자동으로 자기 자신을 참조 가능
};
</script>

<style scoped>
.obs-tree {
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans KR", sans-serif;
  font-size: 14px;
  line-height: 1.4;
  width: 260px;
}
.node { margin: 2px 0; }
.row {
  display: flex;
  align-items: center;
  gap: 6px;
}
.expander {
  border: none;
  background: transparent;
  padding: 0;
  cursor: pointer;
  width: 22px;
  height: 22px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.expander.spacer { width: 22px; height: 22px; display: inline-block; }
.box {
  width: 16px;
  height: 16px;
  border: 1px solid #222;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  line-height: 1;
  user-select: none;
}
.check {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}
.label { user-select: none; }
.children {
  margin-left: 22px;
  border-left: 1px solid #bbb;
  padding-left: 10px;
}
</style>
