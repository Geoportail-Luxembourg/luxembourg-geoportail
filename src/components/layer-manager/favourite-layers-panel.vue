<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'

import useLayers from '@/composables/layers/layers.composable'
import useThemes from '@/composables/themes/themes.composable'
import { ThemeNodeModel } from '@/composables/themes/themes.model'
import { useThemeStore } from '@/stores/config.store'
import { useMapStore } from '@/stores/map.store'
import { useLayerTreeStore } from '@/stores/layer-tree.store'
import LayerTreeNode from '@/components/layer-tree/layer-tree-node.vue'
import { themesToLayerTree } from '@/components/layer-tree/layer-tree.mapper'
import type { LayerTreeNodeModel } from '@/components/layer-tree/layer-tree.model'
import {
  layerTreeService,
  FAVOURITES_NODE_ID,
} from '@/components/layer-tree/layer-tree.service'

const mapStore = useMapStore()
const themeStore = useThemeStore()
const layerTreeStore = useLayerTreeStore()
const layers = useLayers()
const themes = useThemes()

const { favouriteLayerIds, favouriteNodesExpanded, expandedNodes } =
  storeToRefs(layerTreeStore)

const favouriteNode = computed<LayerTreeNodeModel | undefined>(() => {
  const children = favouriteLayerIds.value
    .map(id => themes.findById(id))
    .filter((themeNode): themeNode is ThemeNodeModel => !!themeNode)
    .map(themeNode => {
      const child = layerTreeService.applyExpandedNodes(
        layerTreeService.updateLayers(
          themesToLayerTree(themeNode),
          mapStore.layers
        ),
        expandedNodes.value
      )
      return {
        ...child,
        depth: 2,
        favourite: true,
      }
    })

  if (!children.length) return undefined

  return {
    id: FAVOURITES_NODE_ID,
    name: 'Favourites',
    depth: 1,
    expanded: favouriteNodesExpanded.value,
    checked: false,
    favourite: false,
    children,
  }
})

function toggleParent(node: LayerTreeNodeModel) {
  if (node.id === FAVOURITES_NODE_ID) {
    layerTreeStore.setFavouriteNodesExpanded(!favouriteNodesExpanded.value)
    return
  }

  layerTreeStore.setExpanded(node.id, !node.expanded)
}

function toggleLayer(node: LayerTreeNodeModel) {
  const inCurrentTheme = !!themes.findById(node.id, themeStore.theme)
  layers.toggleLayer(+node.id, !node.checked, false, inCurrentTheme)
}

function toggleFavourite(node: LayerTreeNodeModel) {
  layers.setFavourite(+node.id, !node.favourite)
}
</script>

<template>
  <div v-if="favouriteNode" class="mb-2" data-cy="favouriteLayers">
    <layer-tree-node
      :node="favouriteNode"
      @toggle-parent="toggleParent"
      @toggle-layer="toggleLayer"
      @toggle-favourite="toggleFavourite"
    ></layer-tree-node>
  </div>
</template>
