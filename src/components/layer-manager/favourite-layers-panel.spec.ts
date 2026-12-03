import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { mount, VueWrapper } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { nextTick } from 'vue'

import FavouriteLayersPanel from './favourite-layers-panel.vue'
import { useLayerTreeStore } from '@/stores/layer-tree.store'
import type { ThemeNodeModel } from '@/composables/themes/themes.model'

const mocks = vi.hoisted(() => ({
  findById: vi.fn(),
  toggleLayer: vi.fn(),
  setFavourite: vi.fn(),
}))

vi.mock('@/composables/themes/themes.composable', () => ({
  default: () => ({ findById: mocks.findById }),
}))

vi.mock('@/composables/layers/layers.composable', () => ({
  default: () => ({
    toggleLayer: mocks.toggleLayer,
    setFavourite: mocks.setFavourite,
  }),
}))

const layerNode = {
  id: 42,
  name: 'layer-42',
} as ThemeNodeModel

describe('FavouriteLayersPanel', () => {
  let wrapper: VueWrapper
  let layerTreeStore: ReturnType<typeof useLayerTreeStore>

  function mountPanel() {
    wrapper = mount(FavouriteLayersPanel)
  }

  beforeEach(() => {
    setActivePinia(createPinia())
    mocks.findById.mockReset()
    mocks.findById.mockImplementation(id =>
      Number(id) === 42 ? layerNode : undefined
    )
    mocks.toggleLayer.mockReset()
    mocks.setFavourite.mockReset()
    layerTreeStore = useLayerTreeStore()
  })

  afterEach(() => {
    wrapper?.unmount()
  })

  it('renders nothing when there is no favourite', () => {
    mountPanel()

    expect(wrapper.find('[data-cy="favouriteLayers"]').exists()).toBe(false)
  })

  it('renders the favourite layers box', () => {
    layerTreeStore.favouriteLayerIds = [42]
    mountPanel()

    expect(
      wrapper.find('[data-cy="parentLayerLabel-favourites"]').exists()
    ).toBe(true)
    expect(wrapper.find('[data-cy="layerLabel-42"]').exists()).toBe(true)
    expect(
      wrapper.find('[data-cy="layerFavourite-42"]').attributes('aria-pressed')
    ).toBe('true')
  })

  it('collapses and expands the favourites box', async () => {
    layerTreeStore.favouriteLayerIds = [42]
    mountPanel()

    const header = () =>
      wrapper.find('[data-cy="parentLayerLabel-favourites"] button')

    await header().trigger('click')
    await nextTick()

    expect(layerTreeStore.favouriteNodesExpanded).toBe(false)
    expect(header().attributes('aria-expanded')).toBe('false')

    await header().trigger('click')
    await nextTick()

    expect(layerTreeStore.favouriteNodesExpanded).toBe(true)
    expect(header().attributes('aria-expanded')).toBe('true')
    expect(wrapper.find('[data-cy="layerLabel-42"]').exists()).toBe(true)
  })

  it('toggles a layer from the favourites box', async () => {
    layerTreeStore.favouriteLayerIds = [42]
    mountPanel()

    await wrapper.find('[data-cy="layerLabel-42"]').trigger('click')

    expect(mocks.toggleLayer).toHaveBeenCalledWith(42, true, false, true)
  })

  it('removes a layer from the favourites', async () => {
    layerTreeStore.favouriteLayerIds = [42]
    mountPanel()

    await wrapper.find('[data-cy="layerFavourite-42"]').trigger('click')

    expect(mocks.setFavourite).toHaveBeenCalledWith(42, false)
  })
})
