/**
 * Universal Status Summary Card
 * A flexible summary card for entities like Vehicles and System Nodes.
 */

const CARD_VERSION = "1.2.0";

console.info(
  `%c PASSABLE-STATUS-SUMMARY-CARD %c v${CARD_VERSION} IS LOADED `,
  "color: white; background: #0284c7; font-weight: bold; padding: 2px 6px; border-radius: 4px 0 0 4px;",
  "color: #0284c7; background: #e0f2fe; font-weight: bold; padding: 2px 6px; border-radius: 0 4px 4px 0;"
);

const LitElement = Object.getPrototypeOf(
  customElements.get("ha-panel-lovelace") ||
    customElements.get("hui-entities-card") ||
    customElements.get("hui-masonry-view") ||
    customElements.get("hc-main")
);
const html = LitElement.prototype.html;
const css = LitElement.prototype.css;

// --- VISUAL EDITOR ---
class StatusSummaryCardEditor extends LitElement {
  static get properties() {
    return {
      hass: {},
      config: {},
      _expandedItems: { type: Object },
      _expandedAlerts: { type: Object },
      _expandedQuickActions: { type: Object },
      _expandedStatusIcons: { type: Object },
      _expandedStatBlocks: { type: Object },
      _expandedProgressRows: { type: Object },
      _expandedSections: { type: Object },
      _users: { type: Array }
    };
  }

  constructor() {
    super();
    this._expandedItems = {};
    this._expandedAlerts = {};
    this._expandedQuickActions = {};
    this._expandedStatusIcons = {};
    this._expandedStatBlocks = {};
    this._expandedProgressRows = {};
    this._expandedSections = {
      card_settings: true,
      background_settings: false,
      header_badge: false,
      stat_blocks: false,
      progress_rows: false,
      primary_info: false,
      secondary_info: false,
      status_icons: false,
      quick_actions: false,
      alerts: false
    };
    this._users = [];
  }

  connectedCallback() {
    super.connectedCallback();
    this._fetchUsers();
  }

  async _fetchUsers() {
    if (this.hass && this.hass.user && this.hass.user.is_admin) {
      try {
        const users = await this.hass.connection.sendMessagePromise({ type: "config/auth/list" });
        this._users = users.map(u => ({ label: u.name, value: u.id }));
        this.requestUpdate();
      } catch (e) {
        console.error("Failed to fetch users", e);
      }
    }
  }

  setConfig(config) {
    this.config = config;
  }

  _valueChanged(ev) {
    if (!this.config || !this.hass) return;
    
    const target = ev.target;
    let configValue = target.configValue;
    let newValue = ev.detail && ev.detail.value !== undefined ? ev.detail.value : target.value;
    
    if (!configValue) return;

    if (JSON.stringify(this.config[configValue]) === JSON.stringify(newValue)) return;

    if (newValue === "" || newValue === undefined || newValue === null || newValue === false) {
      const newConfig = { ...this.config };
      delete newConfig[configValue];
      this.config = newConfig;
    } else {
      this.config = { ...this.config, [configValue]: newValue };
    }

    this._fireConfigChange();
  }

  _fireConfigChange() {
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this.config }, bubbles: true, composed: true }));
  }

  _toggleAlert(index, ev) {
    if (ev) ev.stopPropagation();
    this._expandedAlerts = { ...(this._expandedAlerts || {}), [index]: !(this._expandedAlerts || {})[index] };
    this.requestUpdate();
  }

  _addAlert(ev) {
    if (ev) { ev.stopPropagation(); ev.preventDefault(); }
    const newAlerts = [...(this.config.alerts || []), { entity: '', state: '' }];
    this.config = { ...this.config, alerts: newAlerts };
    this._expandedAlerts = { ...(this._expandedAlerts || {}), [newAlerts.length - 1]: true };
    this.requestUpdate();
    this._fireConfigChange();
  }

  _removeAlert(index, ev) {
    if (ev) { ev.stopPropagation(); ev.preventDefault(); }
    const newAlerts = [...(this.config.alerts || [])];
    newAlerts.splice(index, 1);
    this.config = { ...this.config, alerts: newAlerts };
    this.requestUpdate();
    this._fireConfigChange();
  }

  _updateAlert(index, field, value) {
    const newAlerts = [...(this.config.alerts || [])];
    if (value === undefined || value === "") {
        delete newAlerts[index][field];
    } else {
        newAlerts[index][field] = value;
    }
    this.config = { ...this.config, alerts: newAlerts };
    this.requestUpdate();
    this._fireConfigChange();
  }

  _toggleQuickAction(index, ev) {
    if (ev) ev.stopPropagation();
    this._expandedQuickActions = { ...this._expandedQuickActions, [index]: !this._expandedQuickActions[index] };
  }

  _addQuickAction() {
    const newActions = [...(this.config.quick_actions || []), { icon: "" }];
    this.config = { ...this.config, quick_actions: newActions };
    this._expandedQuickActions = { ...this._expandedQuickActions, [newActions.length - 1]: true };
    this.requestUpdate();
    this._fireConfigChange();
  }

  _removeQuickAction(index) {
    const newActions = [...(this.config.quick_actions || [])];
    newActions.splice(index, 1);
    this.config = { ...this.config, quick_actions: newActions };
    this.requestUpdate();
    this._fireConfigChange();
  }

  _updateQuickAction(index, field, value) {
    const newActions = [...(this.config.quick_actions || [])];
    if (value === undefined || value === "") {
        delete newActions[index][field];
    } else {
        newActions[index][field] = value;
    }
    this.config = { ...this.config, quick_actions: newActions };
    this._fireConfigChange();
  }

  _toggleStatBlock(index, ev) {
    if (ev) ev.stopPropagation();
    this._expandedStatBlocks = { ...(this._expandedStatBlocks || {}), [index]: !(this._expandedStatBlocks || {})[index] };
    this.requestUpdate();
  }

  _addStatBlock(ev) {
    if (ev) { ev.stopPropagation(); ev.preventDefault(); }
    const newBlocks = [...(this.config.stat_blocks || []), { label: '', entity: '' }];
    this.config = { ...this.config, stat_blocks: newBlocks };
    this._expandedStatBlocks = { ...(this._expandedStatBlocks || {}), [newBlocks.length - 1]: true };
    this.requestUpdate();
    this._fireConfigChange();
  }

  _removeStatBlock(index, ev) {
    if (ev) { ev.stopPropagation(); ev.preventDefault(); }
    const newBlocks = [...(this.config.stat_blocks || [])];
    newBlocks.splice(index, 1);
    this.config = { ...this.config, stat_blocks: newBlocks };
    this.requestUpdate();
    this._fireConfigChange();
  }

  _updateStatBlock(index, field, value) {
    const newBlocks = [...(this.config.stat_blocks || [])];
    if (value === undefined || value === "") {
      delete newBlocks[index][field];
    } else {
      newBlocks[index][field] = value;
    }
    this.config = { ...this.config, stat_blocks: newBlocks };
    this.requestUpdate();
    this._fireConfigChange();
  }

  _toggleProgressRow(index, ev) {
    if (ev) ev.stopPropagation();
    this._expandedProgressRows = { ...(this._expandedProgressRows || {}), [index]: !(this._expandedProgressRows || {})[index] };
    this.requestUpdate();
  }

  _addProgressRow(ev) {
    if (ev) { ev.stopPropagation(); ev.preventDefault(); }
    const newRows = [...(this.config.progress_rows || []), { name: '', entity: '' }];
    this.config = { ...this.config, progress_rows: newRows };
    this._expandedProgressRows = { ...(this._expandedProgressRows || {}), [newRows.length - 1]: true };
    this.requestUpdate();
    this._fireConfigChange();
  }

  _removeProgressRow(index, ev) {
    if (ev) { ev.stopPropagation(); ev.preventDefault(); }
    const newRows = [...(this.config.progress_rows || [])];
    newRows.splice(index, 1);
    this.config = { ...this.config, progress_rows: newRows };
    this.requestUpdate();
    this._fireConfigChange();
  }

  _updateProgressRow(index, field, value) {
    const newRows = [...(this.config.progress_rows || [])];
    if (value === undefined || value === "") {
      delete newRows[index][field];
    } else {
      newRows[index][field] = value;
    }
    this.config = { ...this.config, progress_rows: newRows };
    this.requestUpdate();
    this._fireConfigChange();
  }

  _toggleSection(section, ev) {
    if (ev) ev.stopPropagation();
    this._expandedSections = { ...this._expandedSections, [section]: !this._expandedSections[section] };
    this.requestUpdate();
  }

  _toggleStatusIcon(index, ev) {
    if (ev) ev.stopPropagation();
    this._expandedStatusIcons = { ...this._expandedStatusIcons, [index]: !this._expandedStatusIcons[index] };
    this.requestUpdate();
  }

  _addStatusIcon() {
    const newIcons = [...(this.config.status_icons || []), ""]; // Add empty string for backwards compat
    this.config = { ...this.config, status_icons: newIcons };
    this._expandedStatusIcons = { ...this._expandedStatusIcons, [newIcons.length - 1]: true };
    this.requestUpdate();
    this._fireConfigChange();
  }

  _removeStatusIcon(index) {
    const newIcons = [...(this.config.status_icons || [])];
    newIcons.splice(index, 1);
    this.config = { ...this.config, status_icons: newIcons };
    this.requestUpdate();
    this._fireConfigChange();
  }

  _updateStatusIcon(index, field, value) {
    const newIcons = [...(this.config.status_icons || [])];
    
    // If it's a string currently, convert to object
    if (typeof newIcons[index] === 'string') {
        newIcons[index] = { entity: newIcons[index] };
    } else {
        newIcons[index] = { ...newIcons[index] };
    }
    
    if (value === undefined || value === "") {
        delete newIcons[index][field];
    } else {
        newIcons[index][field] = value;
    }
    this.config = { ...this.config, status_icons: newIcons };
    this.requestUpdate();
    this._fireConfigChange();
  }

  _toggleItem(index, ev) {
    if (ev) ev.stopPropagation();
    this._expandedItems = { ...this._expandedItems, [index]: !this._expandedItems[index] };
  }

  _addSecondaryInfo() {
    const newInfo = [...(this.config.secondary_info || []), { entity: "" }];
    this.config = { ...this.config, secondary_info: newInfo };
    this._expandedItems = { ...this._expandedItems, [newInfo.length - 1]: true };
    this.requestUpdate();
    this._fireConfigChange();
  }

  _removeSecondaryInfo(index) {
    const newInfo = [...(this.config.secondary_info || [])];
    newInfo.splice(index, 1);
    this.config = { ...this.config, secondary_info: newInfo };
    this.requestUpdate();
    this._fireConfigChange();
  }

  _moveSecondaryInfoUp(index) {
    if (index === 0) return;
    const newInfo = [...(this.config.secondary_info || [])];
    const temp = newInfo[index - 1];
    newInfo[index - 1] = newInfo[index];
    newInfo[index] = temp;
    this.config = { ...this.config, secondary_info: newInfo };
    
    const exp1 = this._expandedItems[index - 1];
    const exp2 = this._expandedItems[index];
    this._expandedItems = { ...this._expandedItems, [index - 1]: exp2, [index]: exp1 };
    
    this._fireConfigChange();
  }

  _moveSecondaryInfoDown(index) {
    const newInfo = [...(this.config.secondary_info || [])];
    if (index === newInfo.length - 1) return;
    const temp = newInfo[index + 1];
    newInfo[index + 1] = newInfo[index];
    newInfo[index] = temp;
    this.config = { ...this.config, secondary_info: newInfo };
    
    const exp1 = this._expandedItems[index];
    const exp2 = this._expandedItems[index + 1];
    this._expandedItems = { ...this._expandedItems, [index]: exp2, [index + 1]: exp1 };
    
    this._fireConfigChange();
  }

  _updateSecondaryInfo(index, field, value) {
    const newInfo = [...(this.config.secondary_info || [])];
    if (value === undefined || value === "") {
        delete newInfo[index][field];
    } else {
        newInfo[index][field] = value;
    }
    this.config = { ...this.config, secondary_info: newInfo };
    this._fireConfigChange();
  }

  _addColorMap(ev) {
    if (ev) { ev.stopPropagation(); ev.preventDefault(); }
    const newColorMap = [...(this.config.color_map || []), { state: '', color: '', intensity: 20 }];
    this.config = { ...this.config, color_map: newColorMap };
    this.requestUpdate();
    this._fireConfigChange();
  }

  _removeColorMap(index, ev) {
    if (ev) { ev.stopPropagation(); ev.preventDefault(); }
    const newColorMap = [...(this.config.color_map || [])];
    newColorMap.splice(index, 1);
    this.config = { ...this.config, color_map: newColorMap };
    this.requestUpdate();
    this._fireConfigChange();
  }

  _updateColorMap(index, field, value) {
    const newColorMap = [...(this.config.color_map || [])];
    if (value === undefined || value === "") {
        delete newColorMap[index][field];
    } else {
        newColorMap[index][field] = value;
    }
    this.config = { ...this.config, color_map: newColorMap };
    this.requestUpdate();
    this._fireConfigChange();
  }

  render() {
    if (!this.hass || !this.config) return html``;

    const secondaryInfo = this.config.secondary_info || [];
    
    let primaryAttributes = [];
    if (this.config.primary_info?.entity && this.hass.states[this.config.primary_info.entity]) {
        primaryAttributes = Object.keys(this.hass.states[this.config.primary_info.entity].attributes);
    }
    const primaryAttributeOptions = [
        { label: "Main State", value: "state" },
        ...primaryAttributes.map(attr => ({ label: attr, value: attr }))
    ];

    const extraOptionsBase = [
        { label: "Last Changed", value: "last_changed" },
        { label: "Last Updated", value: "last_updated" },
    ];
    const primaryExtraOptions = [...extraOptionsBase, ...primaryAttributes.map(attr => ({ label: attr, value: attr }))];

    const colorMapThemeOptions = [
        { label: "Primary Color", value: "var(--primary-color)" },
        { label: "Accent Color", value: "var(--accent-color)" },
        { label: "Success Color", value: "var(--success-color)" },
        { label: "Warning Color", value: "var(--warning-color)" },
        { label: "Error Color", value: "var(--error-color)" },
        { label: "Info Color", value: "var(--info-color)" },
        { label: "Card Background (Default)", value: "var(--ha-card-background, var(--card-background-color, white))" }
    ];

    const renderSectionHeader = (id, title, extraBtn) => html`
        <div class="section-header" @click=${(ev) => this._toggleSection(id, ev)} style="cursor: pointer; user-select: none;">
            <div style="display: flex; align-items: center; gap: 8px;">
                <ha-icon icon="${this._expandedSections[id] ? 'mdi:chevron-down' : 'mdi:chevron-right'}"></ha-icon>
                <h3 style="margin: 0; pointer-events: none;">${title}</h3>
            </div>
            ${extraBtn || ''}
        </div>
    `;

    return html`
      <div class="card-config">
        <!-- 1. CARD SETTINGS -->
        ${renderSectionHeader('card_settings', 'Card Settings')}
        <div style="display: ${this._expandedSections.card_settings ? 'block' : 'none'};">
            <ha-selector
            .hass=${this.hass}
            .selector=${{ text: {} }}
            .value=${this.config.title || ""}
            .label=${"Card Title"}
            .configValue=${"title"}
            @value-changed=${this._valueChanged}
            ></ha-selector>
            
            <ha-selector
            .hass=${this.hass}
            .selector=${{ icon: {} }}
            .value=${this.config.icon || ""}
            .label=${"Card Icon (Overrides State Icon)"}
            .configValue=${"icon"}
            @value-changed=${this._valueChanged}
            ></ha-selector>
            
            <ha-selector
            .hass=${this.hass}
            .selector=${{ text: {} }}
            .value=${this.config.image || ""}
            .label=${"Card Image URL or Path (Overrides Icon entirely)"}
            .configValue=${"image"}
            @value-changed=${this._valueChanged}
            ></ha-selector>

            <ha-selector
            .hass=${this.hass}
            .selector=${{ ui_action: {} }}
            .value=${this.config.tap_action || { action: "more-info" }}
            .label=${"Tap Action"}
            .configValue=${"tap_action"}
            @value-changed=${this._valueChanged}
            ></ha-selector>
        </div>

        <!-- 2. BACKGROUND SETTINGS -->
        ${renderSectionHeader('background_settings', 'Background Settings', html`<ha-button @click=${(ev) => { ev.stopPropagation(); this._addColorMap(ev); }}>Add Color Map</ha-button>`)}
        <div style="display: ${this._expandedSections.background_settings ? 'block' : 'none'};">
            <p><i>Upload or select a custom image to fill the background of the entire card.</i></p>
            <ha-selector
            .hass=${this.hass}
            .selector=${{ text: {} }}
            .value=${this.config.background_image || ""}
            .label=${"Background Image URL or Path (/local/bg.jpg)"}
            .configValue=${"background_image"}
            @value-changed=${this._valueChanged}
            ></ha-selector>

            <h4 style="margin-top: 24px;">Dynamic Card Background Colors</h4>
            <p><i>Change the entire card background color dynamically based on the Primary Entity's state.</i></p>
            ${(this.config.color_map || []).map((cmap, index) => html`
                <div class="item-container" style="border: 1px solid var(--divider-color); border-radius: 8px; padding: 16px; margin-bottom: 16px;">
                    <div class="item-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; cursor: default;">
                        <h4 style="margin: 0;">Color Map ${index + 1}</h4>
                            <div class="item-actions" @click=${(ev) => ev.stopPropagation()}>
                                <ha-icon icon="mdi:delete" @click=${(ev) => this._removeColorMap(index, ev)} style="cursor: pointer; padding: 8px;"></ha-icon>
                            </div>
                    </div>
                    <div class="side-by-side">
                        <ha-selector
                            .hass=${this.hass}
                            .selector=${{ text: {} }}
                            .value=${cmap.state || ""}
                            .label=${"Entity State"}
                            @value-changed=${(ev) => this._updateColorMap(index, 'state', ev.detail.value)}
                        ></ha-selector>
                        <ha-selector
                            .hass=${this.hass}
                            .selector=${{ select: { options: colorMapThemeOptions, custom_value: true } }}
                            .value=${cmap.color || ""}
                            .label=${"Background Color"}
                            @value-changed=${(ev) => this._updateColorMap(index, 'color', ev.detail.value)}
                        ></ha-selector>
                    </div>
                    <ha-selector
                        .hass=${this.hass}
                        .selector=${{ number: { mode: "slider", min: 0, max: 100, step: 1 } }}
                        .value=${cmap.intensity ?? 20}
                        .label=${"Color Intensity / Opacity (%)"}
                        @value-changed=${(ev) => this._updateColorMap(index, 'intensity', ev.detail.value)}
                        style="margin-top: 8px;"
                    ></ha-selector>
                </div>
            `)}
        </div>

        <!-- HEADER STATUS BADGE -->
        ${renderSectionHeader('header_badge', 'Header Status Badge (Optional)')}
        <div style="display: ${this._expandedSections.header_badge ? 'block' : 'none'};">
            <p><i>Display a compact pill status badge in the top right of the card header (e.g., "Internet up").</i></p>
            <ha-selector
                .hass=${this.hass}
                .selector=${{ entity: {} }}
                .value=${this.config.header_badge?.entity || ""}
                .label=${"Status Entity"}
                @value-changed=${(ev) => {
                    const hb = { ...(this.config.header_badge || {}), entity: ev.detail.value };
                    this.config = { ...this.config, header_badge: hb };
                    this._fireConfigChange();
                }}
            ></ha-selector>
            <ha-selector
                .hass=${this.hass}
                .selector=${{ text: {} }}
                .value=${this.config.header_badge?.text || ""}
                .label=${"Custom Badge Text (Optional, e.g. Internet up)"}
                @value-changed=${(ev) => {
                    const hb = { ...(this.config.header_badge || {}), text: ev.detail.value };
                    this.config = { ...this.config, header_badge: hb };
                    this._fireConfigChange();
                }}
            ></ha-selector>
            <div class="side-by-side" style="margin-top: 16px;">
                <ha-selector
                    .hass=${this.hass}
                    .selector=${{ select: { options: colorMapThemeOptions, custom_value: true } }}
                    .value=${this.config.header_badge?.color || ""}
                    .label=${"Dot / Text Color (Optional)"}
                    @value-changed=${(ev) => {
                        const hb = { ...(this.config.header_badge || {}), color: ev.detail.value };
                        this.config = { ...this.config, header_badge: hb };
                        this._fireConfigChange();
                    }}
                ></ha-selector>
                <ha-selector
                    .hass=${this.hass}
                    .selector=${{ select: { options: colorMapThemeOptions, custom_value: true } }}
                    .value=${this.config.header_badge?.bg_color || ""}
                    .label=${"Badge Background Color (Optional)"}
                    @value-changed=${(ev) => {
                        const hb = { ...(this.config.header_badge || {}), bg_color: ev.detail.value };
                        this.config = { ...this.config, header_badge: hb };
                        this._fireConfigChange();
                    }}
                ></ha-selector>
            </div>
        </div>

        <!-- STAT BLOCKS GRID -->
        ${renderSectionHeader('stat_blocks', 'Stat Blocks Grid (Modular Tiles)', html`<ha-button @click=${(ev) => { ev.stopPropagation(); this._addStatBlock(ev); }}>Add Block</ha-button>`)}
        <div style="display: ${this._expandedSections.stat_blocks ? 'block' : 'none'};">
            <p><i>Display metric tiles in a responsive grid (e.g. Main Network speeds, IP addresses). If unconfigured or blank, this section takes zero space.</i></p>
            <div class="list-editor">
                ${(this.config.stat_blocks || []).map((block, index) => {
                  const isExpanded = (this._expandedStatBlocks || {})[index];
                  const blockTitle = block.label || block.entity || 'Block ' + (index + 1);
                  return html`
                    <div class="list-item">
                        <div class="item-header" @click=${(ev) => this._toggleStatBlock(index, ev)} style="cursor: pointer; margin-bottom: ${isExpanded ? '12px' : '0'};">
                            <div style="display: flex; align-items: center; gap: 4px; overflow: hidden;">
                                <svg viewBox="0 0 24 24" style="width: 24px; height: 24px; fill: currentColor; flex-shrink: 0;">
                                    <path d="${isExpanded ? 'M7.41,8.59L12,13.17L16.59,8.59L18,10L12,16L6,10L7.41,8.59Z' : 'M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z'}"></path>
                                </svg>
                                <span style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-size: 0.95em;">${blockTitle}</span>
                            </div>
                            <div class="item-actions" @click=${(ev) => ev.stopPropagation()}>
                                <ha-icon icon="mdi:delete" @click=${(ev) => this._removeStatBlock(index, ev)} style="cursor: pointer; padding: 8px;"></ha-icon>
                            </div>
                        </div>
                        ${isExpanded ? html`
                          <div class="item-content">
                              <ha-selector
                                  .hass=${this.hass}
                                  .selector=${{ text: {} }}
                                  .value=${block.label || ""}
                                  .label=${"Block Label (e.g. MAIN NETWORK, WAN IP)"}
                                  @value-changed=${(ev) => this._updateStatBlock(index, 'label', ev.detail.value)}
                              ></ha-selector>
                              <div class="side-by-side" style="margin-top: 16px;">
                                  <ha-selector
                                      .hass=${this.hass}
                                      .selector=${{ entity: {} }}
                                      .value=${block.entity || ""}
                                      .label=${"Primary Entity"}
                                      @value-changed=${(ev) => this._updateStatBlock(index, 'entity', ev.detail.value)}
                                  ></ha-selector>
                                  <ha-selector
                                      .hass=${this.hass}
                                      .selector=${{ entity: {} }}
                                      .value=${block.secondary_entity || ""}
                                      .label=${"Secondary Entity (for dual e.g. down/up)"}
                                      @value-changed=${(ev) => this._updateStatBlock(index, 'secondary_entity', ev.detail.value)}
                                  ></ha-selector>
                              </div>
                              <div class="side-by-side" style="margin-top: 16px;">
                                  <ha-selector
                                      .hass=${this.hass}
                                      .selector=${{ text: {} }}
                                      .value=${block.unit || ""}
                                      .label=${"Unit (Optional, e.g. Mbps)"}
                                      @value-changed=${(ev) => this._updateStatBlock(index, 'unit', ev.detail.value)}
                                  ></ha-selector>
                                  <ha-selector
                                      .hass=${this.hass}
                                      .selector=${{ text: {} }}
                                      .value=${block.caption || ""}
                                      .label=${"Caption / Subtitle (Optional)"}
                                      @value-changed=${(ev) => this._updateStatBlock(index, 'caption', ev.detail.value)}
                                  ></ha-selector>
                              </div>
                              <ha-selector
                                  .hass=${this.hass}
                                  .selector=${{ ui_action: {} }}
                                  .value=${block.tap_action || { action: "more-info" }}
                                  .label=${"Tap Action"}
                                  @value-changed=${(ev) => this._updateStatBlock(index, 'tap_action', ev.detail.value)}
                                  style="margin-top: 16px;"
                              ></ha-selector>
                          </div>
                        ` : ''}
                    </div>
                  `;
                })}
            </div>
        </div>

        <!-- PROGRESS BAR ROWS -->
        ${renderSectionHeader('progress_rows', 'Progress Bar Rows (Modular Rows)', html`<ha-button @click=${(ev) => { ev.stopPropagation(); this._addProgressRow(ev); }}>Add Progress Row</ha-button>`)}
        <div style="display: ${this._expandedSections.progress_rows ? 'block' : 'none'};">
            <p><i>Display horizontal progress bars with status dots and secondary metrics (e.g. Storage, Memory). If unconfigured or blank, this section takes zero space.</i></p>
            <div class="list-editor">
                ${(this.config.progress_rows || []).map((row, index) => {
                  const isExpanded = (this._expandedProgressRows || {})[index];
                  const rowTitle = row.name || row.entity || 'Progress Row ' + (index + 1);
                  return html`
                    <div class="list-item">
                        <div class="item-header" @click=${(ev) => this._toggleProgressRow(index, ev)} style="cursor: pointer; margin-bottom: ${isExpanded ? '12px' : '0'};">
                            <div style="display: flex; align-items: center; gap: 4px; overflow: hidden;">
                                <svg viewBox="0 0 24 24" style="width: 24px; height: 24px; fill: currentColor; flex-shrink: 0;">
                                    <path d="${isExpanded ? 'M7.41,8.59L12,13.17L16.59,8.59L18,10L12,16L6,10L7.41,8.59Z' : 'M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z'}"></path>
                                </svg>
                                <span style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-size: 0.95em;">${rowTitle}</span>
                            </div>
                            <div class="item-actions" @click=${(ev) => ev.stopPropagation()}>
                                <ha-icon icon="mdi:delete" @click=${(ev) => this._removeProgressRow(index, ev)} style="cursor: pointer; padding: 8px;"></ha-icon>
                            </div>
                        </div>
                        ${isExpanded ? html`
                          <div class="item-content">
                              <ha-selector
                                  .hass=${this.hass}
                                  .selector=${{ text: {} }}
                                  .value=${row.name || ""}
                                  .label=${"Row Name (e.g. Internal Storage, Memory)"}
                                  @value-changed=${(ev) => this._updateProgressRow(index, 'name', ev.detail.value)}
                              ></ha-selector>
                              <div class="side-by-side" style="margin-top: 16px;">
                                  <ha-selector
                                      .hass=${this.hass}
                                      .selector=${{ entity: {} }}
                                      .value=${row.entity || ""}
                                      .label=${"Primary Metric Entity"}
                                      @value-changed=${(ev) => this._updateProgressRow(index, 'entity', ev.detail.value)}
                                  ></ha-selector>
                                  <ha-selector
                                      .hass=${this.hass}
                                      .selector=${{ text: {} }}
                                      .value=${row.unit || ""}
                                      .label=${"Unit (Optional, default: %)"}
                                      @value-changed=${(ev) => this._updateProgressRow(index, 'unit', ev.detail.value)}
                                  ></ha-selector>
                              </div>
                              <div class="side-by-side" style="margin-top: 16px;">
                                  <ha-selector
                                      .hass=${this.hass}
                                      .selector=${{ entity: {} }}
                                      .value=${row.secondary_entity || ""}
                                      .label=${"Secondary Metric Entity (Optional, e.g. Temp)"}
                                      @value-changed=${(ev) => this._updateProgressRow(index, 'secondary_entity', ev.detail.value)}
                                  ></ha-selector>
                                  <ha-selector
                                      .hass=${this.hass}
                                      .selector=${{ select: { options: colorMapThemeOptions, custom_value: true } }}
                                      .value=${row.color || ""}
                                      .label=${"Bar Fill Color (Optional)"}
                                      @value-changed=${(ev) => this._updateProgressRow(index, 'color', ev.detail.value)}
                                  ></ha-selector>
                              </div>
                              <ha-selector
                                  .hass=${this.hass}
                                  .selector=${{ ui_action: {} }}
                                  .value=${row.tap_action || { action: "more-info" }}
                                  .label=${"Tap Action"}
                                  @value-changed=${(ev) => this._updateProgressRow(index, 'tap_action', ev.detail.value)}
                                  style="margin-top: 16px;"
                              ></ha-selector>
                          </div>
                        ` : ''}
                    </div>
                  `;
                })}
            </div>
        </div>

        <!-- 3. PRIMARY INFORMATION -->
        ${renderSectionHeader('primary_info', 'Primary Information')}
        <div style="display: ${this._expandedSections.primary_info ? 'block' : 'none'};">
            <ha-selector
            .hass=${this.hass}
            .selector=${{ entity: {} }}
            .value=${this.config.primary_info?.entity || ""}
            .label=${"Primary Entity"}
            @value-changed=${(ev) => {
                const val = ev.detail.value;
                const primary_info = { ...this.config.primary_info, entity: val };
                this.config = { ...this.config, primary_info };
                this._fireConfigChange();
            }}
            ></ha-selector>
            
            <div class="side-by-side">
            <ha-selector
                .hass=${this.hass}
                .selector=${{ text: {} }}
                .value=${this.config.primary_info?.name || ""}
                .label=${"Name (Optional)"}
                @value-changed=${(ev) => {
                const val = ev.detail.value;
                const primary_info = { ...this.config.primary_info, name: val };
                this.config = { ...this.config, primary_info };
                this._fireConfigChange();
                }}
            ></ha-selector>
            <ha-selector
                .hass=${this.hass}
                .selector=${{ select: { options: primaryAttributeOptions, custom_value: true } }}
                .value=${this.config.primary_info?.attribute || "state"}
                .label=${"Attribute (Optional)"}
                @value-changed=${(ev) => {
                const val = ev.detail.value === 'state' ? '' : ev.detail.value;
                const primary_info = { ...this.config.primary_info, attribute: val };
                this.config = { ...this.config, primary_info };
                this._fireConfigChange();
                }}
            ></ha-selector>
            </div>
            
            <div class="side-by-side" style="margin-top: 16px;">
                <ha-selector
                    .hass=${this.hass}
                    .selector=${{ text: {} }}
                    .value=${this.config.primary_info?.unit || ""}
                    .label=${"Unit (Optional)"}
                    @value-changed=${(ev) => {
                    const val = ev.detail.value;
                    const primary_info = { ...this.config.primary_info, unit: val };
                    this.config = { ...this.config, primary_info };
                    this._fireConfigChange();
                    }}
                ></ha-selector>
                <div style="display: flex; align-items: center;">
                    <ha-formfield .label=${"Hide Name entirely"}>
                        <ha-switch
                            .checked=${this.config.primary_info?.hide_name || false}
                            @change=${(ev) => {
                                const primary_info = { ...this.config.primary_info, hide_name: ev.target.checked };
                                this.config = { ...this.config, primary_info };
                                this._fireConfigChange();
                            }}
                        ></ha-switch>
                    </ha-formfield>
                </div>
            </div>
            
            <ha-selector
            .hass=${this.hass}
            .selector=${{ select: { options: primaryExtraOptions, multiple: true, custom_value: true } }}
            .value=${this.config.primary_info?.extra_info || []}
            .label=${"Sub-labels (Extra Info)"}
            @value-changed=${(ev) => {
                const val = ev.detail.value;
                const primary_info = { ...this.config.primary_info, extra_info: val };
                this.config = { ...this.config, primary_info };
                this._fireConfigChange();
            }}
            ></ha-selector>

            <ha-formfield .label=${"Plot History in Background"}>
            <ha-switch
                .checked=${this.config.primary_info?.show_history || false}
                @change=${(ev) => {
                const primary_info = { ...this.config.primary_info, show_history: ev.target.checked };
                this.config = { ...this.config, primary_info };
                this._fireConfigChange();
                }}
            ></ha-switch>
            </ha-formfield>

            ${this.config.primary_info?.show_history ? html`
            <ha-selector
                .hass=${this.hass}
                .selector=${{ number: { mode: "box", step: 1 } }}
                .value=${this.config.primary_info?.history_hours ?? 12}
                .label=${"History Timeframe (Hours)"}
                @value-changed=${(ev) => {
                const primary_info = { ...this.config.primary_info, history_hours: ev.detail.value };
                this.config = { ...this.config, primary_info };
                this._fireConfigChange();
                }}
                style="margin-top: 16px;"
            ></ha-selector>
            ` : ''}

            <ha-formfield .label=${"Show Primary Value as a Bar Gauge"} style="margin-top: 16px;">
            <ha-switch
                .checked=${this.config.primary_info?.show_gauge || false}
                @change=${(ev) => {
                const primary_info = { ...this.config.primary_info, show_gauge: ev.target.checked };
                this.config = { ...this.config, primary_info };
                this._fireConfigChange();
                }}
            ></ha-switch>
            </ha-formfield>

            ${this.config.primary_info?.show_gauge ? html`
            <div class="side-by-side" style="margin-top: 16px;">
                <ha-selector
                .hass=${this.hass}
                .selector=${{ number: { mode: "box", step: 1 } }}
                .value=${this.config.primary_info?.gauge_min ?? 0}
                .label=${"Gauge Minimum"}
                @value-changed=${(ev) => {
                    const primary_info = { ...this.config.primary_info, gauge_min: ev.detail.value };
                    this.config = { ...this.config, primary_info };
                    this._fireConfigChange();
                }}
                ></ha-selector>
                <ha-selector
                .hass=${this.hass}
                .selector=${{ number: { mode: "box", step: 1 } }}
                .value=${this.config.primary_info?.gauge_max ?? 100}
                .label=${"Gauge Maximum"}
                @value-changed=${(ev) => {
                    const primary_info = { ...this.config.primary_info, gauge_max: ev.detail.value };
                    this.config = { ...this.config, primary_info };
                    this._fireConfigChange();
                }}
                ></ha-selector>
            </div>
            ` : ''}
        </div>

        <!-- 4. SECONDARY INFORMATION -->
        ${renderSectionHeader('secondary_info', 'Secondary Information', html`<ha-button @click=${(ev) => { ev.stopPropagation(); this._addSecondaryInfo(); }}>Add Item</ha-button>`)}
        <div style="display: ${this._expandedSections.secondary_info ? 'block' : 'none'};">
            <ha-selector
            .hass=${this.hass}
            .selector=${{ select: { options: [{label: "List (Default)", value: "list"}, {label: "Grid (Dense)", value: "grid"}, {label: "Rings (Compact Gauges)", value: "rings"}], mode: "dropdown" } }}
            .value=${this.config.secondary_layout || "list"}
            .label=${"Secondary Layout Style"}
            .configValue=${"secondary_layout"}
            @value-changed=${this._valueChanged}
            ></ha-selector>
            
            <div class="list-editor">
                ${secondaryInfo.map((info, index) => {
                const entityId = info.entity;
                let attributes = [];
                if (entityId && this.hass.states[entityId]) {
                    attributes = Object.keys(this.hass.states[entityId].attributes);
                }
                
                const attributeOptions = [
                    { label: "Main State", value: "state" },
                    ...attributes.map(attr => ({ label: attr, value: attr }))
                ];
                const extraOptionsBase = [
                    { label: "Last Changed", value: "last_changed" },
                    { label: "Last Updated", value: "last_updated" },
                ];
                const secondaryExtraOptions = [...extraOptionsBase, ...attributes.map(attr => ({ label: attr, value: attr }))];

                const isExpanded = this._expandedItems[index];
                const headerTitle = info.name || info.entity || 'Item ' + (index + 1);

                return html`
                    <div class="list-item">
                        <div class="item-header" @click=${(ev) => this._toggleItem(index, ev)} style="cursor: pointer; margin-bottom: ${isExpanded ? '12px' : '0'};">
                            <div style="display: flex; align-items: center; gap: 4px; overflow: hidden;">
                                <svg viewBox="0 0 24 24" style="width: 24px; height: 24px; fill: currentColor; flex-shrink: 0;">
                                    <path d="${isExpanded ? 'M7.41,8.59L12,13.17L16.59,8.59L18,10L12,16L6,10L7.41,8.59Z' : 'M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z'}"></path>
                                </svg>
                                <span style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-size: 0.95em;">${headerTitle}</span>
                            </div>
                            <div class="item-actions" @click=${(ev) => ev.stopPropagation()}>
                                <ha-icon-button
                                    .label=${"Move Up"}
                                    .path=${"M13,18V10L16.5,13.5L17.92,12.08L12,6.16L6.08,12.08L7.5,13.5L11,10V18H13Z"}
                                    @click=${() => this._moveSecondaryInfoUp(index)}
                                    ?disabled=${index === 0}
                                ></ha-icon-button>
                                <ha-icon-button
                                    .label=${"Move Down"}
                                    .path=${"M11,6V14L7.5,10.5L6.08,11.92L12,17.84L17.92,11.92L16.5,10.5L13,14V6H11Z"}
                                    @click=${() => this._moveSecondaryInfoDown(index)}
                                    ?disabled=${index === secondaryInfo.length - 1}
                                ></ha-icon-button>
                                <ha-icon-button
                                    .label=${"Remove"}
                                    .path=${"M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z"}
                                    @click=${() => this._removeSecondaryInfo(index)}
                                ></ha-icon-button>
                            </div>
                        </div>
                        
                        <div style="display: ${isExpanded ? 'block' : 'none'};">
                            <ha-selector
                                .hass=${this.hass}
                                .selector=${{ entity: {} }}
                            .value=${info.entity || ""}
                            .label=${"Entity"}
                            @value-changed=${(ev) => this._updateSecondaryInfo(index, 'entity', ev.detail.value)}
                        ></ha-selector>
                        
                        <ha-selector
                            .hass=${this.hass}
                            .selector=${{ select: { options: attributeOptions, mode: "dropdown", custom_value: true } }}
                            .value=${info.attribute || "state"}
                            .label=${"Value to Display (State or Attribute)"}
                            @value-changed=${(ev) => this._updateSecondaryInfo(index, 'attribute', ev.detail.value === 'state' ? undefined : ev.detail.value)}
                        ></ha-selector>
                        
                        <div class="side-by-side">
                            <ha-selector
                                .hass=${this.hass}
                                .selector=${{ text: {} }}
                                .value=${info.name || ""}
                                .label=${"Name (Optional)"}
                                @value-changed=${(ev) => this._updateSecondaryInfo(index, 'name', ev.detail.value)}
                            ></ha-selector>
                            <ha-selector
                                .hass=${this.hass}
                                .selector=${{ text: {} }}
                                .value=${info.unit || ""}
                                .label=${"Custom Unit"}
                                @value-changed=${(ev) => this._updateSecondaryInfo(index, 'unit', ev.detail.value)}
                            ></ha-selector>
                        </div>

                        <ha-selector
                            .hass=${this.hass}
                            .selector=${{ select: { options: secondaryExtraOptions, multiple: true, custom_value: true } }}
                            .value=${info.extra_info || []}
                            .label=${"Sub-labels (Extra Info)"}
                            @value-changed=${(ev) => this._updateSecondaryInfo(index, 'extra_info', ev.detail.value)}
                        ></ha-selector>
                        
                        <ha-selector
                            .hass=${this.hass}
                            .selector=${{ icon: {} }}
                            .value=${info.icon || ""}
                            .label=${"Icon (Optional)"}
                            @value-changed=${(ev) => this._updateSecondaryInfo(index, 'icon', ev.detail.value)}
                        ></ha-selector>

                        <div class="side-by-side" style="margin-top: 16px;">
                            <ha-selector
                                .hass=${this.hass}
                                .selector=${{ select: { options: colorMapThemeOptions, custom_value: true } }}
                                .value=${info.color_on || ""}
                                .label=${"Color (On / Alert State)"}
                                @value-changed=${(ev) => this._updateSecondaryInfo(index, 'color_on', ev.detail.value)}
                            ></ha-selector>
                            <ha-selector
                                .hass=${this.hass}
                                .selector=${{ select: { options: colorMapThemeOptions, custom_value: true } }}
                                .value=${info.color_off || ""}
                                .label=${"Color (Off / Normal State)"}
                                @value-changed=${(ev) => this._updateSecondaryInfo(index, 'color_off', ev.detail.value)}
                            ></ha-selector>
                        </div>

                        <div class="side-by-side" style="margin-top: 16px;">
                            <ha-formfield .label=${"Show Value as a Gauge"}>
                                <ha-switch
                                    .checked=${info.show_gauge || false}
                                    @change=${(ev) => this._updateSecondaryInfo(index, 'show_gauge', ev.target.checked)}
                                ></ha-switch>
                            </ha-formfield>
                            <ha-formfield .label=${"Hide Icon"}>
                                <ha-switch
                                    .checked=${info.hide_icon || false}
                                    @change=${(ev) => this._updateSecondaryInfo(index, 'hide_icon', ev.target.checked)}
                                ></ha-switch>
                            </ha-formfield>
                            <ha-formfield .label=${"Hide Name"}>
                                <ha-switch
                                    .checked=${info.hide_name || false}
                                    @change=${(ev) => this._updateSecondaryInfo(index, 'hide_name', ev.target.checked)}
                                ></ha-switch>
                            </ha-formfield>
                        </div>

                        ${info.show_gauge ? html`
                        <div class="side-by-side" style="margin-top: 16px;">
                            <ha-selector
                            .hass=${this.hass}
                            .selector=${{ number: { mode: "box", step: 1 } }}
                            .value=${info.gauge_min ?? 0}
                            .label=${"Gauge Min"}
                            @value-changed=${(ev) => this._updateSecondaryInfo(index, 'gauge_min', ev.detail.value)}
                            ></ha-selector>
                            <ha-selector
                            .hass=${this.hass}
                            .selector=${{ number: { mode: "box", step: 1 } }}
                            .value=${info.gauge_max ?? 100}
                            .label=${"Gauge Max"}
                            @value-changed=${(ev) => this._updateSecondaryInfo(index, 'gauge_max', ev.detail.value)}
                            ></ha-selector>
                        </div>
                        ` : ''}
                        </div>
                    </div>
                `;
                })}
            </div>
        </div>

        <!-- 5. STATUS ICONS -->
        ${renderSectionHeader('status_icons', 'Status Icons', html`<ha-button @click=${(ev) => { ev.stopPropagation(); this._addStatusIcon(); }}>Add Icon</ha-button>`)}
        <div style="display: ${this._expandedSections.status_icons ? 'block' : 'none'};">
            <p><i>Add entities to display as small icons in the top right corner. You can use standard state icons or customize the icons and colors completely!</i></p>
            
            <ha-formfield .label=${"Only show icons when state is active (e.g. 'home' or 'on')"}>
            <ha-switch
                .checked=${this.config.status_icons_active_only || false}
                @change=${(ev) => {
                this.config = { ...this.config, status_icons_active_only: ev.target.checked };
                this._fireConfigChange();
                }}
            ></ha-switch>
            </ha-formfield>

            <div class="list-editor" style="margin-top: 16px;">
                ${(this.config.status_icons || []).map((iconObj, index) => {
                const isString = typeof iconObj === 'string';
                const entityId = isString ? iconObj : iconObj.entity;
                const isExpanded = this._expandedStatusIcons[index];
                const headerTitle = entityId || 'Icon ' + (index + 1);

                return html`
                    <div class="list-item">
                        <div class="item-header" @click=${(ev) => this._toggleStatusIcon(index, ev)} style="cursor: pointer; margin-bottom: ${isExpanded ? '12px' : '0'};">
                            <div style="display: flex; align-items: center; gap: 4px; overflow: hidden;">
                                <svg viewBox="0 0 24 24" style="width: 24px; height: 24px; fill: currentColor; flex-shrink: 0;">
                                    <path d="${isExpanded ? 'M7.41,8.59L12,13.17L16.59,8.59L18,10L12,16L6,10L7.41,8.59Z' : 'M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z'}"></path>
                                </svg>
                                <span style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-size: 0.95em;">${headerTitle}</span>
                            </div>
                            <div class="item-actions" @click=${(ev) => ev.stopPropagation()}>
                                <ha-icon-button
                                    .label=${"Remove"}
                                    .path=${"M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z"}
                                    @click=${() => this._removeStatusIcon(index)}
                                ></ha-icon-button>
                            </div>
                        </div>
                        
                        <div style="display: ${isExpanded ? 'block' : 'none'};">
                            <ha-selector
                                .hass=${this.hass}
                                .selector=${{ entity: {} }}
                                .value=${entityId || ""}
                                .label=${"Entity"}
                                @value-changed=${(ev) => this._updateStatusIcon(index, 'entity', ev.detail.value)}
                            ></ha-selector>
                            
                            <div class="side-by-side" style="margin-top: 16px;">
                                <ha-selector
                                    .hass=${this.hass}
                                    .selector=${{ icon: {} }}
                                    .value=${isString ? "" : (iconObj.icon_on || "")}
                                    .label=${"Icon (On State)"}
                                    @value-changed=${(ev) => this._updateStatusIcon(index, 'icon_on', ev.detail.value)}
                                ></ha-selector>
                                <ha-selector
                                    .hass=${this.hass}
                                    .selector=${{ icon: {} }}
                                    .value=${isString ? "" : (iconObj.icon_off || "")}
                                    .label=${"Icon (Off State)"}
                                    @value-changed=${(ev) => this._updateStatusIcon(index, 'icon_off', ev.detail.value)}
                                ></ha-selector>
                            </div>
                            
                            <div class="side-by-side" style="margin-top: 16px;">
                                <ha-selector
                                    .hass=${this.hass}
                                    .selector=${{ select: { options: colorMapThemeOptions, custom_value: true } }}
                                    .value=${isString ? "" : (iconObj.icon_color_on || "")}
                                    .label=${"Icon Color (On State)"}
                                    @value-changed=${(ev) => this._updateStatusIcon(index, 'icon_color_on', ev.detail.value)}
                                ></ha-selector>
                                <ha-selector
                                    .hass=${this.hass}
                                    .selector=${{ select: { options: colorMapThemeOptions, custom_value: true } }}
                                    .value=${isString ? "" : (iconObj.icon_color_off || "")}
                                    .label=${"Icon Color (Off State)"}
                                    @value-changed=${(ev) => this._updateStatusIcon(index, 'icon_color_off', ev.detail.value)}
                                ></ha-selector>
                            </div>

                            <div class="side-by-side" style="margin-top: 16px;">
                                <ha-selector
                                    .hass=${this.hass}
                                    .selector=${{ select: { options: colorMapThemeOptions, custom_value: true } }}
                                    .value=${isString ? "" : (iconObj.bg_color_on || "")}
                                    .label=${"Background Color (On State)"}
                                    @value-changed=${(ev) => this._updateStatusIcon(index, 'bg_color_on', ev.detail.value)}
                                ></ha-selector>
                                <ha-selector
                                    .hass=${this.hass}
                                    .selector=${{ select: { options: colorMapThemeOptions, custom_value: true } }}
                                    .value=${isString ? "" : (iconObj.bg_color_off || "")}
                                    .label=${"Background Color (Off State)"}
                                    @value-changed=${(ev) => this._updateStatusIcon(index, 'bg_color_off', ev.detail.value)}
                                ></ha-selector>
                            </div>

                            <ha-selector
                                .hass=${this.hass}
                                .selector=${{ ui_action: {} }}
                                .value=${isString ? { action: "more-info" } : (iconObj.tap_action || { action: "more-info" })}
                                .label=${"Tap Action"}
                                @value-changed=${(ev) => this._updateStatusIcon(index, 'tap_action', ev.detail.value)}
                                style="margin-top: 16px;"
                            ></ha-selector>
                            <ha-selector
                                .hass=${this.hass}
                                .selector=${{ ui_action: {} }}
                                .value=${isString ? { action: "none" } : (iconObj.hold_action || { action: "none" })}
                                .label=${"Hold Action"}
                                @value-changed=${(ev) => this._updateStatusIcon(index, 'hold_action', ev.detail.value)}
                                style="margin-top: 16px;"
                            ></ha-selector>
                        </div>
                    </div>
                `;
                })}
            </div>
        </div>

        <!-- 6. QUICK ACTIONS -->
        ${renderSectionHeader('quick_actions', 'Quick Actions', html`<ha-button @click=${(ev) => { ev.stopPropagation(); this._addQuickAction(); }}>Add Action</ha-button>`)}
        <div style="display: ${this._expandedSections.quick_actions ? 'block' : 'none'};">
            <p><i>Add actionable buttons below the main title.</i></p>
            <div class="list-editor">
                ${(this.config.quick_actions || []).map((action, index) => {
                const isExpanded = this._expandedQuickActions[index];
                const headerTitle = action.name || 'Action ' + (index + 1);

                return html`
                    <div class="list-item">
                        <div class="item-header" @click=${(ev) => this._toggleQuickAction(index, ev)} style="cursor: pointer; margin-bottom: ${isExpanded ? '12px' : '0'};">
                            <div style="display: flex; align-items: center; gap: 4px; overflow: hidden;">
                                <svg viewBox="0 0 24 24" style="width: 24px; height: 24px; fill: currentColor; flex-shrink: 0;">
                                    <path d="${isExpanded ? 'M7.41,8.59L12,13.17L16.59,8.59L18,10L12,16L6,10L7.41,8.59Z' : 'M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z'}"></path>
                                </svg>
                                ${action.icon ? html`<ha-icon icon="${action.icon}" style="margin-right: 8px;"></ha-icon>` : ''}
                                <span style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-size: 0.95em;">${headerTitle}</span>
                            </div>
                            <div class="item-actions" @click=${(ev) => ev.stopPropagation()}>
                                <ha-icon-button
                                    .label=${"Remove"}
                                    .path=${"M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z"}
                                    @click=${() => this._removeQuickAction(index)}
                                ></ha-icon-button>
                            </div>
                        </div>
                        
                        <div style="display: ${isExpanded ? 'block' : 'none'};">
                            <ha-selector
                                .hass=${this.hass}
                                .selector=${{ entity: {} }}
                                .value=${action.entity || ""}
                                .label=${"Entity (Optional, for dynamic state)"}
                                @value-changed=${(ev) => this._updateQuickAction(index, 'entity', ev.detail.value)}
                            ></ha-selector>

                            ${!action.entity ? html`
                                <ha-selector
                                    .hass=${this.hass}
                                    .selector=${{ icon: {} }}
                                    .value=${action.icon || ""}
                                    .label=${"Static Icon"}
                                    @value-changed=${(ev) => this._updateQuickAction(index, 'icon', ev.detail.value)}
                                    style="margin-top: 16px;"
                                ></ha-selector>
                            ` : html`
                                <div class="side-by-side" style="margin-top: 16px;">
                                    <ha-selector
                                        .hass=${this.hass}
                                        .selector=${{ icon: {} }}
                                        .value=${action.icon_on || ""}
                                        .label=${"Icon (On State)"}
                                        @value-changed=${(ev) => this._updateQuickAction(index, 'icon_on', ev.detail.value)}
                                    ></ha-selector>
                                    <ha-selector
                                        .hass=${this.hass}
                                        .selector=${{ icon: {} }}
                                        .value=${action.icon_off || ""}
                                        .label=${"Icon (Off State)"}
                                        @value-changed=${(ev) => this._updateQuickAction(index, 'icon_off', ev.detail.value)}
                                    ></ha-selector>
                                </div>
                                <div class="side-by-side" style="margin-top: 16px;">
                                    <ha-selector
                                        .hass=${this.hass}
                                        .selector=${{ select: { options: colorMapThemeOptions, custom_value: true } }}
                                        .value=${action.icon_color_on || ""}
                                        .label=${"Icon Color (On State)"}
                                        @value-changed=${(ev) => this._updateQuickAction(index, 'icon_color_on', ev.detail.value)}
                                    ></ha-selector>
                                    <ha-selector
                                        .hass=${this.hass}
                                        .selector=${{ select: { options: colorMapThemeOptions, custom_value: true } }}
                                        .value=${action.bg_color_on || ""}
                                        .label=${"Background Color (On State)"}
                                        @value-changed=${(ev) => this._updateQuickAction(index, 'bg_color_on', ev.detail.value)}
                                    ></ha-selector>
                                </div>
                                <div class="side-by-side" style="margin-top: 16px;">
                                    <ha-selector
                                        .hass=${this.hass}
                                        .selector=${{ select: { options: colorMapThemeOptions, custom_value: true } }}
                                        .value=${action.icon_color_off || ""}
                                        .label=${"Icon Color (Off State)"}
                                        @value-changed=${(ev) => this._updateQuickAction(index, 'icon_color_off', ev.detail.value)}
                                    ></ha-selector>
                                    <ha-selector
                                        .hass=${this.hass}
                                        .selector=${{ select: { options: colorMapThemeOptions, custom_value: true } }}
                                        .value=${action.bg_color_off || ""}
                                        .label=${"Background Color (Off State)"}
                                        @value-changed=${(ev) => this._updateQuickAction(index, 'bg_color_off', ev.detail.value)}
                                    ></ha-selector>
                                </div>
                            `}

                            <ha-selector
                                .hass=${this.hass}
                                .selector=${{ text: {} }}
                                .value=${action.name || ""}
                                .label=${"Tooltip / Name (Optional)"}
                                @value-changed=${(ev) => this._updateQuickAction(index, 'name', ev.detail.value)}
                                style="margin-top: 16px;"
                            ></ha-selector>
                            <ha-selector
                                .hass=${this.hass}
                                .selector=${{ ui_action: {} }}
                                .value=${action.tap_action || { action: "none" }}
                                .label=${"Tap Action"}
                                @value-changed=${(ev) => this._updateQuickAction(index, 'tap_action', ev.detail.value)}
                                style="margin-top: 16px;"
                            ></ha-selector>
                            <ha-selector
                                .hass=${this.hass}
                                .selector=${{ ui_action: {} }}
                                .value=${action.hold_action || { action: "none" }}
                                .label=${"Hold Action"}
                                @value-changed=${(ev) => this._updateQuickAction(index, 'hold_action', ev.detail.value)}
                                style="margin-top: 16px;"
                            ></ha-selector>

                            <!-- NEW VISIBILITY SETTINGS -->
                            <ha-selector
                                .hass=${this.hass}
                                .selector=${{ select: { multiple: true, custom_value: true, options: this._users || [] } }}
                                .value=${action.visible_users || []}
                                .label=${"Visible to Users (Select users or type User ID)"}
                                @value-changed=${(ev) => this._updateQuickAction(index, 'visible_users', ev.detail.value)}
                                style="margin-top: 16px;"
                            ></ha-selector>
                        </div>
                    </div>
                `;
                })}
            </div>
        </div>

        <!-- 7. ALERTS & CONDITIONAL NOTIFICATIONS -->
        ${renderSectionHeader('alerts', 'Alerts & Conditional Notifications', html`<ha-button @click=${(ev) => { ev.stopPropagation(); this._addAlert(ev); }}>Add Alert</ha-button>`)}
        <div style="display: ${this._expandedSections.alerts ? 'block' : 'none'};">
            <p><i>Display notification icons and override secondary rings when a specific entity matches a state.</i></p>

            <ha-formfield .label=${"Show Alert Icons in Card Header"} style="margin-bottom: 16px;">
                <ha-switch
                    .checked=${this.config.show_header_alerts !== false}
                    @change=${(ev) => {
                    this.config = { ...this.config, show_header_alerts: ev.target.checked };
                    this._fireConfigChange();
                    }}
                ></ha-switch>
            </ha-formfield>

            <div class="list-editor">
                ${(this.config.alerts || []).map((alert, index) => {
                const isExpanded = (this._expandedAlerts || {})[index];
                const headerTitle = alert.entity || 'Alert ' + (index + 1);

                return html`
                    <div class="list-item">
                        <div class="item-header" @click=${(ev) => this._toggleAlert(index, ev)} style="cursor: pointer; margin-bottom: ${isExpanded ? '12px' : '0'};">
                            <div style="display: flex; align-items: center; gap: 4px; overflow: hidden;">
                                <svg viewBox="0 0 24 24" style="width: 24px; height: 24px; fill: currentColor; flex-shrink: 0;">
                                    <path d="${isExpanded ? 'M7.41,8.59L12,13.17L16.59,8.59L18,10L12,16L6,10L7.41,8.59Z' : 'M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z'}"></path>
                                </svg>
                                <span style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-size: 0.95em;">${headerTitle}</span>
                            </div>
                            <div class="item-actions" @click=${(ev) => ev.stopPropagation()}>
                                <ha-icon icon="mdi:delete" @click=${(ev) => this._removeAlert(index, ev)} style="cursor: pointer; padding: 8px;"></ha-icon>
                            </div>
                        </div>
                        ${isExpanded ? html`
                        <div class="item-content">
                            <ha-selector
                                .hass=${this.hass}
                                .selector=${{ entity: {} }}
                                .value=${alert.entity || ""}
                                .label=${"Condition Entity"}
                                @value-changed=${(ev) => this._updateAlert(index, 'entity', ev.detail.value)}
                            ></ha-selector>
                            <div class="side-by-side" style="margin-top: 16px;">
                                <ha-selector
                                    .hass=${this.hass}
                                    .selector=${{ text: {} }}
                                    .value=${alert.state || ""}
                                    .label=${"When state equals"}
                                    @value-changed=${(ev) => this._updateAlert(index, 'state', ev.detail.value)}
                                ></ha-selector>
                                <ha-selector
                                    .hass=${this.hass}
                                    .selector=${{ icon: {} }}
                                    .value=${alert.icon || ""}
                                    .label=${"Alert Icon"}
                                    @value-changed=${(ev) => this._updateAlert(index, 'icon', ev.detail.value)}
                                ></ha-selector>
                            </div>
                            <ha-selector
                                .hass=${this.hass}
                                .selector=${{ select: { options: colorMapThemeOptions, custom_value: true } }}
                                .value=${alert.color || ""}
                                .label=${"Alert Color (e.g. var(--warning-color) or red)"}
                                @value-changed=${(ev) => this._updateAlert(index, 'color', ev.detail.value)}
                                style="margin-top: 16px;"
                            ></ha-selector>
                            <ha-selector
                                .hass=${this.hass}
                                .selector=${{ ui_action: {} }}
                                .value=${alert.tap_action || { action: "more-info" }}
                                .label=${"Tap Action"}
                                @value-changed=${(ev) => this._updateAlert(index, 'tap_action', ev.detail.value)}
                                style="margin-top: 16px;"
                            ></ha-selector>
                        </div>
                        ` : ''}
                    </div>
                `;
                })}
            </div>
            
            <p><i>Note: For 'alerts', please switch to the Code editor to configure the YAML array, as they involve complex logic operations.</i></p>
        </div>
      </div>
    `;
  }

  static get styles() {
    return css`
      :host {
        font-family: var(--ha-font-family-body, var(--font-family, inherit));
        color: var(--md-sys-color-on-surface, var(--primary-text-color));
      }
      ha-selector {
        display: block;
        margin-bottom: 16px;
      }
      ha-formfield {
        display: block;
        margin-bottom: 8px;
      }
      h3 {
        margin-top: 24px;
        margin-bottom: 8px;
        color: var(--md-sys-color-on-surface, var(--primary-text-color));
      }
      .section-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-top: 24px;
        margin-bottom: 8px;
        border-bottom: 1px solid var(--md-sys-color-outline-variant, var(--divider-color, rgba(128, 128, 128, 0.22)));
        padding-bottom: 8px;
      }
      .section-header h3 {
        margin: 0;
        color: var(--md-sys-color-primary, var(--primary-color));
      }
      .list-editor {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }
      .list-item {
        border: 1px solid var(--md-sys-color-outline-variant, var(--divider-color, rgba(128, 128, 128, 0.22)));
        border-radius: var(--md-sys-shape-corner-large, 16px);
        padding: 16px;
        background: var(--md-sys-color-surface-container, var(--card-background-color, rgba(128, 128, 128, 0.06)));
      }
      .item-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-weight: bold;
        margin-bottom: 12px;
        color: var(--md-sys-color-on-surface, var(--primary-text-color));
      }
      .item-actions {
        display: flex;
        gap: 0px;
      }
      .side-by-side {
        display: flex;
        gap: 12px;
        flex-wrap: wrap;
      }
      .side-by-side > * {
        flex: 1 1 140px;
        min-width: 0;
        max-width: 100%;
      }
      p {
        color: var(--md-sys-color-on-surface-variant, var(--secondary-text-color));
        font-size: 0.9em;
      }
    `;
  }
}
if (!customElements.get("status-summary-card-editor")) {
  customElements.define("status-summary-card-editor", StatusSummaryCardEditor);
}
if (!customElements.get("passable-status-summary-card-editor")) {
  class PassableStatusSummaryCardEditor extends StatusSummaryCardEditor {}
  customElements.define("passable-status-summary-card-editor", PassableStatusSummaryCardEditor);
}

// --- MAIN CARD ---
class StatusSummaryCard extends LitElement {
  static get properties() {
    return {
      hass: {},
      config: {},
      _history: { type: Array }
    };
  }

  static getConfigElement() {
    return document.createElement("passable-status-summary-card-editor");
  }

  constructor() {
    super();
    this._history = [];
    this._fetchTimer = null;
  }

  connectedCallback() {
    super.connectedCallback();
    if (this.config?.primary_info?.show_history) {
      this._fetchHistory();
      this._fetchTimer = setInterval(() => this._fetchHistory(), 300000); // 5 min
    }
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this._fetchTimer) {
      clearInterval(this._fetchTimer);
      this._fetchTimer = null;
    }
  }

  updated(changedProps) {
    super.updated(changedProps);
    if (changedProps.has("config")) {
      const oldConfig = changedProps.get("config");
      const newConfig = this.config;
      
      const shouldFetch = newConfig?.primary_info?.show_history && (
        !oldConfig || 
        oldConfig.primary_info?.entity !== newConfig.primary_info?.entity || 
        oldConfig.primary_info?.history_hours !== newConfig.primary_info?.history_hours
      );

      if (shouldFetch) {
        this._fetchHistory();
      }
      
      if (!newConfig?.primary_info?.show_history && this._fetchTimer) {
        clearInterval(this._fetchTimer);
        this._fetchTimer = null;
        this._history = [];
      } else if (newConfig?.primary_info?.show_history && !this._fetchTimer) {
        this._fetchTimer = setInterval(() => this._fetchHistory(), 300000);
      }
    }
  }

  async _fetchHistory() {
    if (!this.hass || !this.config?.primary_info?.entity) return;
    const entityId = this.config.primary_info.entity;
    const hours = this.config.primary_info.history_hours ?? 12;
    
    const now = new Date();
    const startTime = new Date(now.getTime() - hours * 60 * 60 * 1000).toISOString();
    const endTime = now.toISOString();

    try {
      const history = await this.hass.callApi(
        "GET",
        `history/period/${startTime}?filter_entity_id=${entityId}&end_time=${endTime}&minimal_response`
      );

      if (history && history.length > 0 && history[0].length > 0) {
        const attr = this.config.primary_info?.attribute;
        const isLightBrightness = attr === 'brightness' && entityId.startsWith('light.');

        const points = history[0]
          .filter(s => s.state !== "unavailable" && s.state !== "unknown")
          .map(s => {
              let valStr;
              if (attr) {
                  if (attr === 'brightness' && s.state === 'off') {
                      valStr = 0;
                  } else {
                      valStr = s.attributes ? s.attributes[attr] : undefined;
                  }
              } else {
                  valStr = s.state;
              }
              
              if (valStr === undefined || valStr === null) return NaN;

              if (isLightBrightness) {
                  return Math.round((parseFloat(valStr) / 255) * 100);
              }

              const stateStr = valStr.toString().toLowerCase();
              if (["on", "home", "true", "playing", "active"].includes(stateStr)) return 1;
              if (["off", "not_home", "false", "idle", "paused", "standby"].includes(stateStr)) return 0;
              return parseFloat(valStr);
          })
          .filter(n => !isNaN(n));
          
        const windowSize = Math.min(20, Math.max(3, Math.floor(points.length / 20)));
        const smoothedPoints = [];
        
        for (let i = 0; i < points.length; i++) {
            const start = Math.max(0, i - windowSize + 1);
            const slice = points.slice(start, i + 1);
            const avg = slice.reduce((a, b) => a + b, 0) / slice.length;
            smoothedPoints.push(avg);
        }

        // Add a duplicate point if there's only 1 point, to draw a flat line
        if (smoothedPoints.length === 1) {
            smoothedPoints.push(smoothedPoints[0]);
        }

        this._history = smoothedPoints;
      }
    } catch (error) {
      console.error("Failed to fetch history:", error);
    }
  }

  static getConfigElement() {
    return document.createElement("passable-status-summary-card-editor");
  }

  static getStubConfig() {
    return {
      title: "Summary Status",
      primary_info: {
        entity: ""
      }
    };
  }

  setConfig(config) {
    if (!config) throw new Error("Invalid configuration");
    this.config = config;
  }

  getCardSize() {
    return 2;
  }

  getGridOptions() {
    return {
      columns: 12,
      min_columns: 4,
      rows: "auto",
      min_rows: 2,
    };
  }

  _evaluateAlert(alert) {
    if (!alert || !alert.entity || !this.hass.states[alert.entity]) return false;
    const stateObj = this.hass.states[alert.entity];
    const stateVal = stateObj.state;
    
    if (alert.state !== undefined) {
      return stateVal === alert.state;
    }
    
    if (alert.operator && alert.value !== undefined) {
      const numericState = parseFloat(stateVal);
      const numericValue = parseFloat(alert.value);
      if (isNaN(numericState) || isNaN(numericValue)) return false;
      
      switch (alert.operator) {
        case ">": return numericState > numericValue;
        case "<": return numericState < numericValue;
        case ">=": return numericState >= numericValue;
        case "<=": return numericState <= numericValue;
        case "==": return numericState == numericValue;
        case "!=": return numericState != numericValue;
      }
    }
    return false;
  }

  _handleAction(ev) {
    const actionConfig = this.config.tap_action || { action: "more-info" };
    this._executeActionConfig(actionConfig);
  }

  _executeActionConfig(actionConfig, defaultEntityId) {
    if (!actionConfig) return;
    const fallbackEntityId = defaultEntityId || this.config.primary_info?.entity;

    if (actionConfig.action === "fire-dom-event") {
      const event = new Event("ll-custom", { bubbles: true, composed: true, cancelable: false });
      event.detail = actionConfig;
      this.dispatchEvent(event);
    } else if (actionConfig.action === "call-service" || actionConfig.action === "perform-action") {
      const serviceString = actionConfig.perform_action || actionConfig.service || "";
      if (serviceString.includes(".")) {
        const [domain, service] = serviceString.split(".");
        const serviceData = { ...(actionConfig.data || {}), ...(actionConfig.target || {}) };
        if (fallbackEntityId && !serviceData.entity_id && !actionConfig.target) {
          serviceData.entity_id = fallbackEntityId;
        }
        this.hass.callService(domain, service, serviceData);
      }
    } else if (actionConfig.action === "navigate") {
      window.history.pushState(null, "", actionConfig.navigation_path);
      const event = new Event("location-changed", { bubbles: true, composed: true });
      window.dispatchEvent(event);
    } else if (actionConfig.action === "url") {
      window.open(actionConfig.url_path, "_blank");
    } else if (actionConfig.action === "more-info") {
      const targetEntity = actionConfig.entity || fallbackEntityId;
      if (targetEntity) {
        const event = new Event("hass-more-info", { bubbles: true, composed: true });
        event.detail = { entityId: targetEntity };
        this.dispatchEvent(event);
      }
    } else if (actionConfig.action === "toggle") {
      const targetEntity = actionConfig.entity || fallbackEntityId;
      if (targetEntity) {
        const domain = targetEntity.split(".")[0];
        this.hass.callService(domain, "toggle", { entity_id: targetEntity });
      }
    }
  }

  _handleQuickActionStart(ev) {
    ev.stopPropagation();
    if (ev.type === 'touchstart') {
      this._lastQuickTouch = Date.now();
    } else if (ev.type === 'mousedown' && this._lastQuickTouch && Date.now() - this._lastQuickTouch < 800) {
      return;
    }
    this._quickActionTimer = Date.now();
  }

  _handleQuickActionEnd(ev, action) {
    ev.stopPropagation();
    if (ev.type === 'touchend') {
      this._lastQuickTouch = Date.now();
    } else if (ev.type === 'mouseup' && this._lastQuickTouch && Date.now() - this._lastQuickTouch < 800) {
      return;
    }
    if (!this._quickActionTimer) return;
    const duration = Date.now() - this._quickActionTimer;
    this._quickActionTimer = null;
    
    if (duration > 400) {
      if (action.hold_action && action.hold_action.action !== "none") {
        this._executeActionConfig(action.hold_action, action.entity);
      }
    } else {
      if (action.tap_action && action.tap_action.action !== "none") {
        this._executeActionConfig(action.tap_action, action.entity);
      }
    }
  }

  _handleStatusIconStart(ev) {
    ev.stopPropagation();
    if (ev.type === 'touchstart') {
      this._lastStatusTouch = Date.now();
    } else if (ev.type === 'mousedown' && this._lastStatusTouch && Date.now() - this._lastStatusTouch < 800) {
      return;
    }
    this._statusIconTimer = Date.now();
  }

  _handleStatusIconEnd(ev, iconObj) {
    ev.stopPropagation();
    if (ev.type === 'touchend') {
      this._lastStatusTouch = Date.now();
    } else if (ev.type === 'mouseup' && this._lastStatusTouch && Date.now() - this._lastStatusTouch < 800) {
      return;
    }
    if (!this._statusIconTimer) return;
    const duration = Date.now() - this._statusIconTimer;
    this._statusIconTimer = null;

    const isString = typeof iconObj === 'string';
    const entityId = isString ? iconObj : iconObj.entity;

    if (duration > 400) {
      // Option A: Only execute hold_action if explicitly configured and not "none"
      if (!isString && iconObj.hold_action && iconObj.hold_action.action && iconObj.hold_action.action !== "none") {
        this._executeActionConfig(iconObj.hold_action, entityId);
      }
    } else {
      // Tap action: default to { action: "more-info" } for entityId if unset
      const tapAction = (!isString && iconObj.tap_action) ? iconObj.tap_action : { action: "more-info", entity: entityId };
      if (tapAction && tapAction.action && tapAction.action !== "none") {
        this._executeActionConfig(tapAction, entityId);
      }
    }
  }

  _handleEntityClick(ev, entityId) {
    if (!entityId) return;
    ev.stopPropagation();
    const event = new Event('hass-more-info', { bubbles: true, composed: true });
    event.detail = { entityId: entityId };
    this.dispatchEvent(event);
  }

  _handleAlertClick(ev, alert) {
    ev.stopPropagation();
    if (alert.tap_action && alert.tap_action.action && alert.tap_action.action !== 'more-info' && alert.tap_action.action !== 'none') {
        const event = new Event('hass-action', { bubbles: true, composed: true });
        event.detail = {
            config: { tap_action: alert.tap_action },
            action: 'tap'
        };
        this.dispatchEvent(event);
    } else {
        this._handleEntityClick(ev, alert.entity);
    }
  }

  _formatRelativeTime(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);
    
    if (diffInSeconds < 60) return `${diffInSeconds} seconds ago`;
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    if (diffInMinutes < 60) return `${diffInMinutes} minute${diffInMinutes !== 1 ? 's' : ''} ago`;
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours} hour${diffInHours !== 1 ? 's' : ''} ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays} day${diffInDays !== 1 ? 's' : ''} ago`;
  }

  _renderExtraInfo(stateObj, extraInfoArray) {
    if (!stateObj || !extraInfoArray || !Array.isArray(extraInfoArray) || extraInfoArray.length === 0) return '';
    
    const parts = extraInfoArray.map(infoType => {
        if (infoType === 'last_changed') return this._formatRelativeTime(stateObj.last_changed);
        if (infoType === 'last_updated') return this._formatRelativeTime(stateObj.last_updated);
        if (stateObj.attributes && stateObj.attributes[infoType] !== undefined) return stateObj.attributes[infoType];
        return '';
    }).filter(p => p !== '');
    
    if (parts.length === 0) return '';
    return html`<div class="extra-info-sublabel">${parts.join(' • ')}</div>`;
  }
  
  _renderSparkline(historyData, color) {
    if (!historyData || historyData.length < 2) return html``;
    const min = Math.min(...historyData);
    const max = Math.max(...historyData);
    const range = max - min;
    const width = 100;
    const height = 100;
    const step = width / (historyData.length - 1);

    const getY = (val) => {
        if (range === 0) {
            return val > 0 ? 10 : height - 10; // offset slightly from top/bottom
        }
        return height - ((val - min) / range) * height;
    };

    let d = `M 0 ${getY(historyData[0])}`;
    for (let i = 1; i < historyData.length; i++) {
      const x = i * step;
      const y = getY(historyData[i]);
      d += ` L ${x} ${y}`;
    }
    
    const areaPath = `${d} L 100 100 L 0 100 Z`;
    const safeEntity = (this.config?.primary_info?.entity || "spark").replace(/[^a-z0-9]/gi, "_")
    const gradId = `grad-${safeEntity}`;

    return html`
      <svg class="sparkline-bg" viewBox="0 0 100 100" preserveAspectRatio="none">
        <defs>
          <linearGradient id="${gradId}" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stop-color="${color}" stop-opacity="0.15" />
            <stop offset="100%" stop-color="${color}" stop-opacity="0.0" />
          </linearGradient>
        </defs>
        <path d="${areaPath}" fill="url(#${gradId})"></path>
        <path d="${d}" fill="none" stroke="${color}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" style="opacity: 0.5"></path>
      </svg>
    `;
  }

  _renderHeaderBadge(badge) {
    if (!badge || !badge.text) return '';
    return html`
      <div
        class="header-badge-pill"
        style="background: ${badge.bg}; color: ${badge.color};"
        @click=${(ev) => {
          ev.stopPropagation();
          if (badge.tap_action) {
            this._executeActionConfig(badge.tap_action, badge.entityId);
          } else if (badge.entityId) {
            this._handleEntityClick(ev, badge.entityId);
          }
        }}
        title="${badge.entityId ? `${badge.entityId}: ${badge.text}` : badge.text}"
      >
        <ha-ripple></ha-ripple>
        ${badge.icon
          ? html`<ha-icon icon="${badge.icon}" style="--mdc-icon-size: 13px; color: ${badge.color};"></ha-icon>`
          : html`<span class="header-badge-dot" style="background: ${badge.color};"></span>`
        }
        <span>${badge.text}</span>
      </div>
    `;
  }

  _renderStatBlocks() {
    if (!this.config.stat_blocks || !Array.isArray(this.config.stat_blocks) || this.config.stat_blocks.length === 0) {
      return '';
    }

    const validBlocks = this.config.stat_blocks.filter(b => b && (b.entity || b.value !== undefined || b.label));
    if (validBlocks.length === 0) return '';

    return html`
      <div class="stat-blocks-grid">
        ${validBlocks.map((block) => {
          let val1 = "N/A";
          let val2 = null;
          let unit = block.unit || "";

          if (block.entity && this.hass.states[block.entity]) {
            const sObj = this.hass.states[block.entity];
            val1 = (block.attribute && sObj.attributes[block.attribute] !== undefined)
              ? sObj.attributes[block.attribute]
              : sObj.state;
            if (!unit && sObj.attributes.unit_of_measurement) {
              unit = sObj.attributes.unit_of_measurement;
            }
          } else if (block.value !== undefined) {
            val1 = block.value;
          }

          if (block.secondary_entity && this.hass.states[block.secondary_entity]) {
            const s2Obj = this.hass.states[block.secondary_entity];
            val2 = (block.secondary_attribute && s2Obj.attributes[block.secondary_attribute] !== undefined)
              ? s2Obj.attributes[block.secondary_attribute]
              : s2Obj.state;
          } else if (block.secondary_value !== undefined) {
            val2 = block.secondary_value;
          }

          const displayValue = val2 !== null ? `${val1} / ${val2}` : `${val1}`;
          const label = block.label || (block.entity && this.hass.states[block.entity]?.attributes?.friendly_name) || "";
          const caption = block.caption || block.subtitle || "";
          const colorStyle = block.color ? `color: ${block.color};` : '';

          return html`
            <div
              class="stat-block clickable-item"
              @click=${(ev) => {
                ev.stopPropagation();
                if (block.tap_action) {
                  this._executeActionConfig(block.tap_action, block.entity);
                } else if (block.entity) {
                  this._handleEntityClick(ev, block.entity);
                }
              }}
            >
              <ha-ripple></ha-ripple>
              ${label ? html`<div class="stat-block-label">${label}</div>` : ''}
              <div class="stat-block-value-row">
                ${block.icon ? html`<ha-icon icon="${block.icon}" class="stat-block-icon"></ha-icon>` : ''}
                <span class="stat-block-value" style="${colorStyle}">${displayValue}</span>
                ${unit ? html`<span class="stat-block-unit">${unit}</span>` : ''}
              </div>
              ${caption ? html`<div class="stat-block-caption">${caption}</div>` : ''}
            </div>
          `;
        })}
      </div>
    `;
  }

  _renderProgressRows() {
    if (!this.config.progress_rows || !Array.isArray(this.config.progress_rows) || this.config.progress_rows.length === 0) {
      return '';
    }

    const validRows = this.config.progress_rows.filter(r => r && (r.entity || r.value !== undefined || r.name));
    if (validRows.length === 0) return '';

    return html`
      <div class="progress-rows-container">
        ${validRows.map((row) => {
          let stateVal = "N/A";
          let unitVal = row.unit !== undefined ? row.unit : "";
          const stateObj = row.entity ? this.hass.states[row.entity] : null;

          if (stateObj) {
            if (row.attribute && stateObj.attributes[row.attribute] !== undefined) {
              stateVal = stateObj.attributes[row.attribute];
            } else {
              stateVal = stateObj.state;
              if (unitVal === "" && stateObj.attributes.unit_of_measurement) {
                unitVal = stateObj.attributes.unit_of_measurement;
              }
            }
          } else if (row.value !== undefined) {
            stateVal = row.value;
          }

          const numVal = parseFloat(stateVal);
          const min = row.min ?? 0;
          const max = row.max ?? 100;
          let pct = 0;
          if (!isNaN(numVal)) {
            pct = Math.max(0, Math.min(100, ((numVal - min) / (max - min)) * 100));
          } else if (['on', 'home', 'active', 'true', 'ok', 'up'].includes(String(stateVal).toLowerCase())) {
            pct = 100;
          }

          let secVal = "";
          if (row.secondary_entity && this.hass.states[row.secondary_entity]) {
            const s2 = this.hass.states[row.secondary_entity];
            const s2Val = row.secondary_attribute ? s2.attributes[row.secondary_attribute] : s2.state;
            const s2Unit = row.secondary_unit !== undefined ? row.secondary_unit : (s2.attributes.unit_of_measurement || "");
            secVal = `${s2Val}${s2Unit}`;
          } else if (row.secondary_value !== undefined) {
            secVal = row.secondary_value;
          }

          const label = row.name || (stateObj?.attributes?.friendly_name) || row.entity || "";
          const fillColor = row.color || 'var(--primary-color, #0284c7)';
          const dotColor = row.status_color || 'var(--success-color, #22c55e)';
          const showDot = row.status_dot !== false;

          return html`
            <div
              class="progress-row-item clickable-item"
              @click=${(ev) => {
                ev.stopPropagation();
                if (row.tap_action) {
                  this._executeActionConfig(row.tap_action, row.entity);
                } else if (row.entity) {
                  this._handleEntityClick(ev, row.entity);
                }
              }}
            >
              <ha-ripple></ha-ripple>
              <div class="progress-row-lead">
                ${showDot ? html`<span class="progress-row-dot" style="background-color: ${dotColor};"></span>` : ''}
                <span class="progress-row-name">${label}</span>
              </div>
              <div class="progress-row-track">
                ${pct > 0 ? html`<div class="progress-row-fill" style="width: ${pct}%; background-color: ${fillColor};"></div>` : ''}
                ${pct < 100 ? html`<div class="progress-row-rest"></div>` : ''}
              </div>
              <div class="progress-row-values">
                <span class="progress-row-pct">${stateVal}${unitVal}</span>
                ${secVal ? html`<span class="progress-row-secondary">${secVal}</span>` : ''}
              </div>
            </div>
          `;
        })}
      </div>
    `;
  }

  render() {
    if (!this.config || !this.hass) return html``;

    const layoutStyle = this.config.secondary_layout || 'list';

    // Primary Info
    let primaryState = "N/A";
    let primaryUnit = "";
    let primaryName = this.config.primary_info?.name || "";
    let primaryStateObj = null;

    if (this.config.primary_info && this.config.primary_info.entity) {
      primaryStateObj = this.hass.states[this.config.primary_info.entity];
      if (primaryStateObj) {
        if (this.config.primary_info.attribute) {
            const attr = this.config.primary_info.attribute;
            primaryState = primaryStateObj.attributes[attr];
            if (primaryState == null) {
                if (attr === 'brightness' && primaryStateObj.state === 'off') {
                    primaryState = 0;
                } else if (attr === 'brightness' && primaryStateObj.state === 'on') {
                    primaryState = 255;
                } else {
                    primaryState = "N/A";
                }
            } 
            if (attr === 'brightness' && primaryStateObj.entity_id.startsWith('light.') && primaryState !== "N/A") {
                primaryState = Math.round((parseFloat(primaryState) / 255) * 100);
                if (!this.config.primary_info.unit) primaryUnit = "%";
            }
        } else {
            primaryState = primaryStateObj.state;
            primaryUnit = this.config.primary_info.unit || primaryStateObj.attributes.unit_of_measurement || "";
        }
        if (!primaryName) primaryName = primaryStateObj.attributes.friendly_name || this.config.primary_info.entity;
      }
    }

    // Evaluate all alerts
    const activeAlerts = (this.config.alerts || []).filter(alert => this._evaluateAlert(alert));
    
    // Determine dynamic color based on active alerts matching the primary entity
    let primaryColor = 'var(--info-color, var(--primary-color))';
    if (primaryStateObj && primaryStateObj.entity_id.startsWith('light.')) {
        if (primaryStateObj.state === 'on') {
            if (primaryStateObj.attributes.rgb_color) {
                const [r, g, b] = primaryStateObj.attributes.rgb_color;
                primaryColor = `rgb(${r}, ${g}, ${b})`;
            } else {
                primaryColor = 'var(--state-light-active-color, var(--state-active-color, #ffc107))';
            }
        } else {
            primaryColor = 'var(--primary-text-color)';
        }
    }

    if (this.config.primary_info?.entity) {
      const primaryAlert = activeAlerts.find(a => a.entity === this.config.primary_info.entity);
      if (primaryAlert && primaryAlert.color) {
        primaryColor = primaryAlert.color;
      }
    }
    
    // Palette for non-light secondary items (skips info-color to contrast with primary)
    const colorPalette = [
        'var(--m3-good)',
        'var(--m3-warn)',
        'var(--m3-danger)',
        'var(--m3-tertiary)',
        'var(--m3-info)',
        '#e91e63',
        '#3f51b5'
    ];
    let paletteIndex = 0;

    // Gauge calculation
    const showGauge = this.config.primary_info?.show_gauge;
    let gaugePct = 0;
    if (showGauge) {
        if (!isNaN(parseFloat(primaryState))) {
            const val = parseFloat(primaryState);
            const min = this.config.primary_info.gauge_min ?? 0;
            const max = this.config.primary_info.gauge_max ?? 100;
            gaugePct = Math.max(0, Math.min(100, ((val - min) / (max - min)) * 100));
        } else if (['on', 'home', 'active', 'playing', 'open', 'unlocked'].includes(String(primaryState).toLowerCase())) {
            gaugePct = 100;
        }
    }

    // Dynamic Card Background Color
    let cardBackground = null;
    let cardIntensity = 0.2;
    if (primaryStateObj && this.config.color_map) {
        const matchingMap = this.config.color_map.find(c => c.state.toString().toLowerCase() === primaryStateObj.state.toString().toLowerCase());
        if (matchingMap && matchingMap.color) {
            cardBackground = matchingMap.color;
            cardIntensity = (matchingMap.intensity ?? 20) / 100;
        }
    }

    const cardBgStyle = this.config.background_image 
        ? `background-image: url('${this.config.background_image}'); background-size: cover; background-position: center;`
        : '';

    // Primary Info existence
    const hasPrimaryInfo = !!(this.config.primary_info && (this.config.primary_info.entity || this.config.primary_info.value));
    const hasAlertsOrIcons = (this.config.status_icons && this.config.status_icons.length > 0) ||
                             ((this.config.show_header_alerts !== false) && activeAlerts.length > 0);

    // Evaluate Header Badge
    let headerBadge = null;
    if (this.config.header_badge) {
      const hb = this.config.header_badge;
      const hbEntityId = typeof hb === 'string' ? hb : hb.entity;
      const hbStateObj = hbEntityId ? this.hass.states[hbEntityId] : null;
      let hbText = (typeof hb === 'object' && hb.text) ? hb.text : (hbStateObj ? hbStateObj.state : '');
      let hbIcon = (typeof hb === 'object' && hb.icon) ? hb.icon : null;
      let hbColor = (typeof hb === 'object' && hb.color) ? hb.color : null;
      let hbBg = (typeof hb === 'object' && hb.bg_color) ? hb.bg_color : null;
      let hbAction = (typeof hb === 'object' && hb.tap_action) ? hb.tap_action : null;

      const isOn = hbStateObj ? ['on', 'home', 'active', 'up', 'connected', 'true', 'online'].includes(String(hbStateObj.state).toLowerCase()) : true;
      if (!hbColor) {
        hbColor = isOn ? 'var(--m3-good)' : 'var(--m3-danger)';
      }
      if (!hbBg) {
        hbBg = isOn
          ? 'color-mix(in srgb, var(--m3-good) 16%, transparent)'
          : 'color-mix(in srgb, var(--m3-danger) 16%, transparent)';
      }

      if (hbText || hbIcon) {
        headerBadge = {
          text: hbText,
          icon: hbIcon,
          color: hbColor,
          bg: hbBg,
          entityId: hbEntityId,
          tap_action: hbAction
        };
      }
    }

    return html`
      <ha-card @click="${this._handleAction}" tabindex="0" style="${cardBgStyle}">
        ${cardBackground ? html`<div class="card-background-overlay" style="background: ${cardBackground}; opacity: ${cardIntensity};"></div>` : ''}
        ${this.config.primary_info?.show_history && this._history.length > 1 
          ? html`<div class="sparkline-container">${this._renderSparkline(this._history, primaryColor)}</div>` 
          : ''}
          
        <div class="card-content">
          <div class="top-row">
            <div class="header">
              ${this.config.image
                  ? html`<img class="main-image" src="${this.config.image}" alt="${primaryName}" />`
                  : (this.config.icon 
                      ? html`<ha-icon class="main-icon title-icon" icon="${this.config.icon}"></ha-icon>` 
                      : (primaryStateObj ? html`<ha-state-icon class="main-icon title-icon" .hass=${this.hass} .stateObj=${primaryStateObj}></ha-state-icon>` : '')
                  )
              }
              <div class="title-container" style="display: flex; flex-direction: column; justify-content: center; gap: 2px;">
                <div class="title">${this.config.title || 'Summary'}</div>
                ${this.config.subtitle ? html`<div class="subtitle">${this.config.subtitle}</div>` : ''}
                ${this.config.quick_actions && this.config.quick_actions.length > 0 ? html`
                  <div class="quick-actions-row">
                    ${this.config.quick_actions.map(action => {
                      if (action.visible_users && action.visible_users.length > 0) {
                          if (!this.hass.user || !action.visible_users.includes(this.hass.user.id)) {
                              return '';
                          }
                      }

                      let actionIcon = action.icon || '';
                      let bgStyle = '';
                      let iconStyle = '';
                      
                      if (action.entity && this.hass.states[action.entity]) {
                          const stateObj = this.hass.states[action.entity];
                          const isOn = ['on', 'home', 'active', 'playing', 'open', 'unlocked', 'true'].includes(String(stateObj.state).toLowerCase());
                          
                          if (isOn) {
                              if (action.icon_on) actionIcon = action.icon_on;
                              if (action.bg_color_on) bgStyle = `background-color: ${action.bg_color_on};`;
                              if (action.icon_color_on) iconStyle = `color: ${action.icon_color_on};`;
                          } else {
                              if (action.icon_off) actionIcon = action.icon_off;
                              if (action.bg_color_off) bgStyle = `background-color: ${action.bg_color_off};`;
                              if (action.icon_color_off) iconStyle = `color: ${action.icon_color_off};`;
                          }
                      }
                      
                      return html`
                        <div class="quick-action-btn" 
                             @mousedown=${this._handleQuickActionStart}
                             @mouseup=${(ev) => this._handleQuickActionEnd(ev, action)}
                             @touchstart=${this._handleQuickActionStart}
                             @touchend=${(ev) => this._handleQuickActionEnd(ev, action)}
                             @touchcancel=${() => { this._quickActionTimer = null; }}
                             @click=${(ev) => ev.stopPropagation()}
                             title="${action.name || ''}"
                             style="${bgStyle}">
                          <ha-ripple></ha-ripple>
                          ${actionIcon ? html`<ha-icon icon="${actionIcon}" style="${iconStyle}"></ha-icon>` : ''}
                        </div>
                      `;
                    })}
                  </div>
                ` : ''}
              </div>
            </div>
            
            ${(hasPrimaryInfo || hasAlertsOrIcons || headerBadge) ? html`
              <div class="primary-info">
                ${headerBadge ? this._renderHeaderBadge(headerBadge) : ''}

                ${hasAlertsOrIcons ? html`
                  <div class="alerts-container">
                    ${this.config.status_icons ? this.config.status_icons.map(iconObj => {
                      const isString = typeof iconObj === 'string';
                      const entityId = isString ? iconObj : iconObj.entity;
                      if (!entityId) return '';
                      
                      const stateObj = this.hass.states[entityId];
                      if (!stateObj) return '';
                      
                      const isActive = ['home', 'on', 'active', 'playing', 'open', 'unlocked', 'true'].includes(String(stateObj.state).toLowerCase());

                      if (this.config.status_icons_active_only && !isActive) return '';
                      
                      let customIcon = '';
                      let iconColor = '';
                      let bgColor = '';

                      if (!isString) {
                          if (isActive) {
                              if (iconObj.icon_on) customIcon = iconObj.icon_on;
                              if (iconObj.icon_color_on) iconColor = iconObj.icon_color_on;
                              if (iconObj.bg_color_on) bgColor = iconObj.bg_color_on;
                          } else {
                              if (iconObj.icon_off) customIcon = iconObj.icon_off;
                              if (iconObj.icon_color_off) iconColor = iconObj.icon_color_off;
                              if (iconObj.bg_color_off) bgColor = iconObj.bg_color_off;
                          }
                      }
                      
                      const styleStr = (iconColor ? `color: ${iconColor}; ` : '') + (bgColor ? `background-color: ${bgColor}; padding: 4px; border-radius: 50%; ` : '');
                      
                      return html`
                        <div class="status-icon-indicator clickable-item" 
                             title="${stateObj.attributes.friendly_name || entityId}: ${stateObj.state}"
                             @mousedown=${this._handleStatusIconStart}
                             @mouseup=${(ev) => this._handleStatusIconEnd(ev, iconObj)}
                             @touchstart=${this._handleStatusIconStart}
                             @touchend=${(ev) => this._handleStatusIconEnd(ev, iconObj)}
                             @touchcancel=${() => { this._statusIconTimer = null; }}
                             @click=${(ev) => ev.stopPropagation()}>
                          ${customIcon 
                            ? html`<ha-icon icon="${customIcon}" style="${styleStr}"></ha-icon>`
                            : (stateObj.attributes.entity_picture
                                ? html`<img src="${stateObj.attributes.entity_picture}" style="width: 24px; height: 24px; border-radius: 50%; object-fit: cover; ${styleStr}" />`
                                : html`<ha-state-icon .hass=${this.hass} .stateObj=${stateObj} style="${styleStr}"></ha-state-icon>`
                              )
                          }
                        </div>
                      `;
                    }) : ''}
                    
                    ${(this.config.show_header_alerts !== false) ? activeAlerts.map(alert => html`
                      <div class="alert-indicator clickable-item" style="background-color: ${alert.color || 'var(--error-color)'};" title="${alert.entity}" @click=${(ev) => this._handleAlertClick(ev, alert)}>
                        <ha-ripple></ha-ripple>
                        <ha-icon icon="${alert.icon || 'mdi:alert'}"></ha-icon>
                      </div>
                    `) : ''}
                  </div>
                ` : ''}

                ${hasPrimaryInfo ? (showGauge ? html`
                  <div class="progress-container clickable-item" @click=${(ev) => this._handleEntityClick(ev, this.config.primary_info?.entity)}>
                    <div class="progress-labels">
                      ${!this.config.primary_info?.hide_name ? html`<span class="primary-name">${primaryName}</span>` : ''}
                      <span class="primary-value-small">${primaryState}${primaryUnit}</span>
                    </div>
                    <div class="progress-bar-bg">
                      ${gaugePct > 0 ? html`<div class="progress-bar-fill" style="width: ${gaugePct}%; background: ${primaryColor};"></div>` : ''}
                      ${gaugePct < 100 ? html`<div class="progress-bar-rest"></div>` : ''}
                    </div>
                  </div>
                ` : html`
                  <div class="clickable-item" style="display: flex; flex-direction: column; align-items: flex-end;" @click=${(ev) => this._handleEntityClick(ev, this.config.primary_info?.entity)}>
                    <div class="primary-value">${primaryState}<span class="primary-unit">${primaryUnit}</span></div>
                    ${!this.config.primary_info?.hide_name ? html`<div class="primary-name">${primaryName}</div>` : ''}
                    ${this._renderExtraInfo(primaryStateObj, this.config.primary_info?.extra_info)}
                  </div>
                `) : ''}
              </div>
            ` : ''}
          </div>

          ${this._renderStatBlocks()}
          ${this._renderProgressRows()}
          
          ${this.config.secondary_info && this.config.secondary_info.length > 0 ? html`
            <div class="secondary-row ${layoutStyle === 'grid' ? 'secondary-grid' : (layoutStyle === 'rings' ? 'secondary-rings' : '')}">
              ${this.config.secondary_info.map(info => {
                const stateObj = this.hass.states[info.entity];
                let stateVal = "N/A";
                let unitVal = info.unit || "";
                
                if (stateObj) {
                    if (info.attribute && info.attribute !== 'state') {
                        stateVal = stateObj.attributes[info.attribute];
                        if (stateVal == null) {
                            if (info.attribute === 'brightness' && stateObj.state === 'off') {
                                stateVal = 0;
                            } else if (info.attribute === 'brightness' && stateObj.state === 'on') {
                                stateVal = 255;
                            } else {
                                stateVal = "N/A";
                            }
                        } 
                        if (info.attribute === 'brightness' && stateObj.entity_id.startsWith('light.') && stateVal !== "N/A") {
                            // Home Assistant natively stores brightness as 0-255. Convert to 0-100%.
                            stateVal = Math.round((parseFloat(stateVal) / 255) * 100);
                            if (!info.unit) unitVal = "%";
                        }
                    } else {
                        stateVal = stateObj.state;
                        if (!info.unit) unitVal = stateObj.attributes.unit_of_measurement || "";
                    }
                }
                
                const displayLabel = info.name || (stateObj ? stateObj.attributes.friendly_name : info.entity);
                
                let itemColor = 'var(--primary-text-color)';
                
                if (stateObj) {
                    const stateStr = String(stateVal).toLowerCase();
                    const isOn = ['on', 'home', 'active', 'playing', 'open', 'unlocked', 'true'].includes(stateStr);

                    // 1. Explicit per-item color overrides
                    if (isOn && info.color_on) {
                        itemColor = info.color_on;
                    } else if (!isOn && info.color_off) {
                        itemColor = info.color_off;
                    } else if (info.color) {
                        itemColor = info.color;
                    }
                    // 2. Light entity RGB / Brightness logic
                    else if (info.entity.startsWith('light.')) {
                        if (stateObj.state === 'on') {
                            if (stateObj.attributes.rgb_color) {
                                const [r, g, b] = stateObj.attributes.rgb_color;
                                itemColor = `rgb(${r}, ${g}, ${b})`;
                            } else {
                                itemColor = 'var(--state-light-active-color, var(--state-active-color, #ffc107))';
                            }
                        }
                    }
                    // 3. Smart Binary / Status Auto-Coloring
                    else if (
                        info.entity.startsWith('binary_sensor.') || 
                        info.entity.startsWith('lock.') || 
                        info.entity.startsWith('cover.') || 
                        info.entity.startsWith('switch.') || 
                        ['on', 'off', 'home', 'not_home', 'open', 'closed', 'locked', 'unlocked'].includes(stateStr)
                    ) {
                        const isBattery = info.entity.includes('battery') || (stateObj.attributes && stateObj.attributes.device_class === 'battery');
                        if (isOn) {
                            itemColor = isBattery ? 'var(--m3-warn)' : 'var(--m3-danger)';
                        } else {
                            itemColor = 'var(--m3-good)';
                        }
                    }
                    // 4. Alert fallback for backwards compatibility
                    else {
                        const itemAlert = activeAlerts.find(a => a.entity === info.entity);
                        if (itemAlert && itemAlert.color) {
                            itemColor = itemAlert.color;
                        } else {
                            itemColor = colorPalette[paletteIndex % colorPalette.length];
                            paletteIndex++;
                        }
                    }
                }

                if (info.show_gauge) {
                    let sGaugePct = 0;
                    if (!isNaN(parseFloat(stateVal))) {
                        const val = parseFloat(stateVal);
                        const min = info.gauge_min ?? 0;
                        const max = info.gauge_max ?? 100;
                        sGaugePct = Math.max(0, Math.min(100, ((val - min) / (max - min)) * 100));
                    } else if (['on', 'home', 'active', 'playing', 'open', 'unlocked'].includes(String(stateVal).toLowerCase())) {
                        sGaugePct = 100;
                    }
                    
                    if (layoutStyle === 'rings') {
                        const radius = 22;
                        const circumference = 2 * Math.PI * radius;
                        const dash = (sGaugePct / 100) * circumference;
                        const strokeColor = itemColor === 'var(--primary-text-color)' ? 'var(--info-color, var(--primary-color))' : itemColor;
                        
                        const totalStr = `${stateVal}${unitVal}`;
                        let fontSize = '0.9em';
                        if (totalStr.length > 6) fontSize = '0.55em';
                        else if (totalStr.length > 4) fontSize = '0.7em';

                        return html`
                            <div class="ring-wrapper clickable-item" @click=${(ev) => this._handleEntityClick(ev, info.entity)}>
                                <ha-ripple></ha-ripple>
                                <div class="ring-container" title="${displayLabel}">
                                    <svg viewBox="0 0 50 50" class="ring-svg">
                                        <circle class="ring-bg" cx="25" cy="25" r="${radius}"></circle>
                                        <circle class="ring-fill" cx="25" cy="25" r="${radius}" 
                                            stroke="${sGaugePct === 0 ? 'none' : strokeColor}" 
                                            stroke-dasharray="${dash} ${circumference}" 
                                            stroke-dashoffset="0"></circle>
                                    </svg>
                                    <div class="ring-value-container">
                                        <span class="ring-value" style="font-size: ${fontSize};">${stateVal}${unitVal}</span>
                                    </div>
                                </div>
                                <div class="ring-label-wrapper">
                                  ${!info.hide_icon ? (info.icon 
                                      ? html`<ha-icon class="secondary-icon" icon="${info.icon}"></ha-icon>` 
                                      : (stateObj ? html`<ha-state-icon class="secondary-icon" .hass=${this.hass} .stateObj=${stateObj}></ha-state-icon>` : ''))
                                      : ''
                                  }
                                  <div style="display: flex; flex-direction: column; align-items: center;">
                                    ${!info.hide_name ? html`<span class="ring-label">${displayLabel}</span>` : ''}
                                    ${this._renderExtraInfo(stateObj, info.extra_info)}
                                  </div>
                                </div>
                            </div>
                        `;
                    }

                    // Default or Grid gauge rendering
                    return html`
                        <div class="secondary-item secondary-item-gauge clickable-item" style="flex: 1 1 100%;" @click=${(ev) => this._handleEntityClick(ev, info.entity)}>
                            <ha-ripple></ha-ripple>
                            <div class="progress-container" style="max-width: 100%;">
                                <div class="progress-labels">
                                    <div style="display: flex; flex-direction: column;">
                                        <span class="secondary-name" style="display: flex; align-items: center; gap: 6px;">
                                            ${!info.hide_icon ? (info.icon ? html`<ha-icon class="secondary-icon" icon="${info.icon}"></ha-icon>` : (stateObj ? html`<ha-state-icon class="secondary-icon" .hass=${this.hass} .stateObj=${stateObj}></ha-state-icon>` : '')) : ''}
                                            ${!info.hide_name ? displayLabel : ''}
                                        </span>
                                        ${this._renderExtraInfo(stateObj, info.extra_info)}
                                    </div>
                                    <span class="secondary-value">${stateVal}${unitVal}</span>
                                </div>
                                <div class="progress-bar-bg">
                                    ${sGaugePct > 0 ? html`<div class="progress-bar-fill" style="width: ${sGaugePct}%; background: ${itemColor === 'var(--primary-text-color)' ? 'var(--info-color, var(--primary-color))' : itemColor};"></div>` : ''}
                                    ${sGaugePct < 100 ? html`<div class="progress-bar-rest"></div>` : ''}
                                </div>
                            </div>
                        </div>
                    `;
                }

                return html`
                  <div class="secondary-item clickable-item" @click=${(ev) => this._handleEntityClick(ev, info.entity)}>
                    <ha-ripple></ha-ripple>
                    ${!info.hide_icon ? (info.icon 
                        ? html`<ha-icon class="secondary-icon" icon="${info.icon}" style="color: ${itemColor === 'var(--primary-text-color)' ? 'var(--state-icon-color)' : itemColor}"></ha-icon>` 
                        : (stateObj ? html`<ha-state-icon class="secondary-icon" .hass=${this.hass} .stateObj=${stateObj} style="color: ${itemColor === 'var(--primary-text-color)' ? 'var(--state-icon-color)' : itemColor}"></ha-state-icon>` : ''))
                        : ''
                    }
                    <div style="display: flex; flex-direction: column; flex: 1;">
                      ${!info.hide_name ? html`<span class="secondary-name">${displayLabel}:</span>` : ''}
                      ${this._renderExtraInfo(stateObj, info.extra_info)}
                    </div>
                    <span class="secondary-value" style="color: ${itemColor === 'var(--primary-text-color)' ? 'inherit' : itemColor}">${stateVal}${unitVal}</span>
                  </div>
                `;
              })}
            </div>
          ` : ''}
        </div>
      </ha-card>
    `;
  }

  static get styles() {
    return css`
      :host {
        display: block;
        font-family: var(--ha-font-family-body, var(--font-family, inherit));

        /* Material 3 Expressive Surface Hierarchy (Nerwyn Material You v5 + HA fallbacks) */
        --m3-surface-low: var(--md-sys-color-surface-container-low, var(--card-background-color, #fff));
        --m3-surface: var(--md-sys-color-surface-container, rgba(128, 128, 128, 0.08));
        --m3-surface-high: var(--md-sys-color-surface-container-high, rgba(128, 128, 128, 0.12));
        --m3-surface-highest: var(--md-sys-color-surface-container-highest, rgba(128, 128, 128, 0.16));
        --m3-on-surface: var(--md-sys-color-on-surface, var(--primary-text-color));
        --m3-on-surface-variant: var(--md-sys-color-on-surface-variant, var(--secondary-text-color));
        --m3-outline-variant: var(--md-sys-color-outline-variant, var(--divider-color, rgba(128, 128, 128, 0.22)));

        /* Material 3 Accent Roles */
        --m3-primary: var(--md-sys-color-primary, var(--primary-color, #03a9f4));
        --m3-on-primary: var(--md-sys-color-on-primary, var(--text-primary-color, #fff));
        --m3-primary-container: var(--md-sys-color-primary-container, color-mix(in srgb, var(--m3-primary) 18%, transparent));
        --m3-on-primary-container: var(--md-sys-color-on-primary-container, var(--m3-primary));
        --m3-secondary-container: var(--md-sys-color-secondary-container, color-mix(in srgb, var(--m3-primary) 14%, var(--m3-surface-high)));
        --m3-on-secondary-container: var(--md-sys-color-on-secondary-container, var(--m3-on-surface));
        --m3-tertiary: var(--md-sys-color-tertiary, #9333ea);
        --m3-tertiary-container: var(--md-sys-color-tertiary-container, color-mix(in srgb, var(--m3-tertiary) 18%, transparent));
        --m3-on-tertiary-container: var(--md-sys-color-on-tertiary-container, var(--m3-tertiary));
        --m3-error: var(--md-sys-color-error, var(--error-color, #dc2626));
        --m3-error-container: var(--md-sys-color-error-container, color-mix(in srgb, var(--m3-error) 18%, transparent));
        --m3-on-error-container: var(--md-sys-color-on-error-container, var(--m3-error));

        /* Harmonized Semantic Colors */
        --m3-good: var(--success-color, #16a34a);
        --m3-warn: var(--warning-color, #d97706);
        --m3-danger: var(--error-color, #dc2626);
        --m3-info: var(--info-color, #0284c7);

        /* Material 3 Expressive Shape Scale */
        --m3-radius-card: var(--ha-card-border-radius, var(--md-sys-shape-corner-extra-large, 28px));
        --m3-radius-inner: clamp(16px, calc(var(--ha-card-border-radius, 28px) - 8px), 20px);
        --m3-radius-lg: var(--md-sys-shape-corner-large, 16px);
        --m3-radius-md: var(--md-sys-shape-corner-medium, 12px);
        --m3-radius-sm: var(--md-sys-shape-corner-small, 8px);
        --m3-radius-full: var(--md-sys-shape-corner-full, 9999px);

        /* Material 3 Expressive Spring Motion */
        --m3-spatial-fast: var(--md-sys-motion-expressive-spatial-fast, 350ms cubic-bezier(0.42, 1.67, 0.21, 0.90));
        --m3-spatial-default: var(--md-sys-motion-expressive-spatial-default, 500ms cubic-bezier(0.38, 1.21, 0.22, 1.00));
        --m3-effects-fast: var(--md-sys-motion-expressive-effects-fast, 150ms cubic-bezier(0.31, 0.94, 0.34, 1.00));
        --m3-effects-default: var(--md-sys-motion-expressive-effects-default, 200ms cubic-bezier(0.34, 0.80, 0.34, 1.00));

        /* State Layers & Focus */
        --m3-state-hover: color-mix(in srgb, var(--m3-on-surface) 8%, transparent);
        --m3-state-press: color-mix(in srgb, var(--m3-on-surface) 12%, transparent);
        --m3-focus-ring: var(--wa-focus-ring, 3px solid var(--md-sys-color-secondary, var(--m3-primary)));
      }

      ha-card:focus-visible,
      .clickable-item:focus-visible,
      .quick-action-btn:focus-visible,
      .header-badge-pill:focus-visible {
        outline: var(--m3-focus-ring);
        outline-offset: 2px;
      }

      ha-card {
        cursor: pointer;
        overflow: hidden;
        border-radius: var(--m3-radius-card);
        background: var(--ha-card-background, var(--m3-surface-low));
        box-shadow: var(--ha-card-box-shadow, var(--md-sys-elevation-level1, 0 2px 4px rgba(0, 0, 0, 0.1)));
        color: var(--m3-on-surface);
        transition: box-shadow var(--m3-effects-default);
        position: relative;
      }
      ha-card:hover {
        box-shadow: var(--ha-card-box-shadow, var(--md-sys-elevation-level2, 0 4px 12px rgba(0, 0, 0, 0.15)));
      }
      .card-background-overlay {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        pointer-events: none;
        z-index: 0;
        transition: background var(--m3-effects-default), opacity var(--m3-effects-default);
      }
      .clickable-item {
        cursor: pointer;
        transition: opacity var(--m3-effects-fast);
      }
      .clickable-item:hover {
        opacity: 0.85;
      }
      .sparkline-container {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 0;
        opacity: 0.35;
        pointer-events: none;
      }
      .sparkline-bg {
        width: 100%;
        height: 100%;
      }
      .card-content {
        padding: 12px 14px;
        position: relative;
        z-index: 1;
      }
      .top-row {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 12px;
      }
      .header {
        display: flex;
        align-items: center;
        gap: 10px;
        flex: 1;
        min-width: 0;
      }
      .title {
        font-family: var(--ha-font-family-heading, var(--font-family, inherit));
        font-size: var(--md-sys-typescale-title-medium-size, 1.12em);
        font-weight: var(--md-sys-typescale-emphasized-title-medium-weight, 600);
        margin: 0;
        line-height: 1.2;
        color: var(--m3-on-surface);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .title-icon, .main-icon {
        color: var(--state-icon-color, var(--m3-on-surface));
        width: 32px;
        height: 32px;
        --mdc-icon-size: 32px;
        flex-shrink: 0;
      }
      .subtitle {
        color: var(--m3-on-surface-variant);
        font-size: var(--md-sys-typescale-body-small-size, 0.85em);
        margin: 2px 0 0;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .main-image {
        max-height: 44px;
        max-width: 110px;
        object-fit: contain;
        border-radius: var(--m3-radius-sm);
        flex-shrink: 0;
      }
      .quick-actions-row {
        display: flex;
        flex-direction: row;
        gap: 8px;
        margin-top: 6px;
      }
      .quick-action-btn {
        position: relative;
        overflow: hidden;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 38px;
        min-width: 38px;
        height: 38px;
        min-height: 38px;
        border-radius: var(--m3-radius-full);
        background-color: var(--m3-surface-high);
        border: 1px solid color-mix(in srgb, var(--m3-outline-variant) 55%, transparent);
        color: var(--m3-on-surface);
        cursor: pointer;
        transition: background-color var(--m3-effects-fast), color var(--m3-effects-fast), border-radius var(--m3-spatial-fast), transform var(--m3-spatial-fast);
      }
      .quick-action-btn:hover {
        background-color: var(--m3-secondary-container);
        color: var(--m3-on-secondary-container);
      }
      .quick-action-btn:active {
        border-radius: var(--m3-radius-md);
        transform: scale(0.92);
      }
      .quick-action-btn ha-icon {
        --mdc-icon-size: 18px;
      }
      .header-badge-pill {
        position: relative;
        overflow: hidden;
        min-height: 32px;
        box-sizing: border-box;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 10px;
        border-radius: var(--m3-radius-full);
        font-size: var(--md-sys-typescale-label-medium-size, 0.75rem);
        font-weight: 600;
        cursor: pointer;
        flex-shrink: 0;
        white-space: nowrap;
        user-select: none;
        transition: opacity var(--m3-effects-fast), border-radius var(--m3-spatial-fast), transform var(--m3-spatial-fast);
      }
      .header-badge-pill:hover {
        opacity: 0.88;
      }
      .header-badge-pill:active {
        border-radius: var(--m3-radius-sm);
        transform: scale(0.95);
      }
      .header-badge-dot {
        width: 7px;
        height: 7px;
        border-radius: var(--m3-radius-full);
        flex-shrink: 0;
      }
      .stat-blocks-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
        gap: 8px;
        margin-top: 10px;
      }
      .stat-block {
        position: relative;
        overflow: hidden;
        background: var(--m3-surface);
        border: 1px solid color-mix(in srgb, var(--m3-outline-variant) 55%, transparent);
        border-radius: var(--m3-radius-md);
        padding: 8px 10px;
        display: flex;
        flex-direction: column;
        justify-content: center;
        min-height: 52px;
        box-sizing: border-box;
        transition: background var(--m3-effects-fast), border-color var(--m3-effects-fast), transform var(--m3-spatial-fast);
      }
      .stat-block:hover {
        background: var(--m3-surface-high);
        border-color: color-mix(in srgb, var(--m3-primary) 38%, transparent);
      }
      .stat-block:active {
        transform: scale(0.98);
      }
      .stat-block-label {
        font-size: 0.65rem;
        font-weight: 700;
        color: var(--m3-on-surface-variant);
        text-transform: uppercase;
        letter-spacing: 0.04em;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        line-height: 1.1;
        margin-bottom: 2px;
      }
      .stat-block-value-row {
        display: flex;
        align-items: baseline;
        gap: 2px;
        min-width: 0;
      }
      .stat-block-icon {
        --mdc-icon-size: 14px;
        margin-right: 3px;
        color: var(--m3-primary);
        align-self: center;
      }
      .stat-block-value {
        font-size: 1.05rem;
        font-weight: 800;
        font-variant-numeric: tabular-nums;
        color: var(--m3-on-surface);
        line-height: 1.15;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .stat-block-unit {
        font-size: 0.7rem;
        font-weight: 600;
        color: var(--m3-on-surface-variant);
        margin-left: 2px;
      }
      .stat-block-caption {
        font-size: 0.65rem;
        color: var(--m3-on-surface-variant);
        margin-top: 2px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        line-height: 1.1;
      }
      .progress-rows-container {
        display: flex;
        flex-direction: column;
        gap: 8px;
        margin-top: 10px;
      }
      .progress-row-item {
        position: relative;
        overflow: hidden;
        min-height: 36px;
        box-sizing: border-box;
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 4px 6px;
        border-radius: var(--m3-radius-sm);
        transition: background var(--m3-effects-fast);
      }
      .progress-row-item:hover {
        background: var(--m3-state-hover);
      }
      .progress-row-lead {
        display: flex;
        align-items: center;
        gap: 6px;
        min-width: 0;
        max-width: 120px;
        flex-shrink: 1;
      }
      .progress-row-dot {
        width: 6px;
        height: 6px;
        border-radius: var(--m3-radius-full);
        flex-shrink: 0;
      }
      .progress-row-name {
        font-size: 0.78rem;
        font-weight: 600;
        color: var(--m3-on-surface);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .progress-row-track {
        flex: 1;
        height: 6px;
        background: transparent;
        border-radius: var(--m3-radius-full);
        position: relative;
        display: flex;
        align-items: center;
        gap: 4px;
        min-width: 50px;
      }
      .progress-row-track::after {
        content: "";
        position: absolute;
        right: 2px;
        top: 50%;
        transform: translateY(-50%);
        width: 4px;
        height: 4px;
        border-radius: 50%;
        background: var(--m3-primary);
        pointer-events: none;
      }
      .progress-row-fill {
        height: 100%;
        flex-shrink: 0;
        border-radius: var(--m3-radius-full);
        transition: width var(--m3-spatial-default);
      }
      .progress-row-rest {
        flex: 1;
        min-width: 0;
        height: 100%;
        background: var(--m3-secondary-container);
        border-radius: var(--m3-radius-full);
      }
      .progress-row-values {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-shrink: 0;
      }
      .progress-row-pct {
        font-size: 0.78rem;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        color: var(--m3-on-surface);
        min-width: 34px;
        text-align: right;
      }
      .progress-row-secondary {
        font-size: 0.72rem;
        font-variant-numeric: tabular-nums;
        color: var(--m3-on-surface-variant);
        min-width: 30px;
        text-align: right;
      }
      .primary-info {
        text-align: right;
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        justify-content: flex-start;
        flex-shrink: 0;
        min-width: 0;
        gap: 4px;
      }
      .primary-value {
        font-size: 1.8em;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
        line-height: 1.1;
        color: var(--m3-on-surface);
      }
      .primary-value-small {
        font-size: 1em;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
        color: var(--m3-on-surface);
        white-space: nowrap;
        margin-left: auto;
      }
      .primary-unit {
        font-size: 0.5em;
        margin-left: 2px;
        font-weight: normal;
        color: var(--m3-on-surface-variant);
      }
      .primary-name {
        font-size: 0.8em;
        color: var(--m3-on-surface-variant);
        text-transform: uppercase;
        letter-spacing: 0.5px;
        white-space: nowrap;
      }
      
      .progress-container {
        width: 100%;
        min-width: 0;
        max-width: 170px;
        margin-top: 4px;
        display: flex;
        flex-direction: column;
        align-items: flex-end;
      }
      .progress-labels {
        display: flex;
        justify-content: space-between;
        align-items: baseline;
        width: 100%;
        gap: 12px;
        margin-bottom: 4px;
      }
      .progress-labels .primary-name, .progress-labels .secondary-name {
        margin-top: 0;
        margin-right: 8px;
        text-align: left;
        white-space: nowrap;
      }
      .progress-bar-bg {
        position: relative;
        width: 100%;
        height: 7px;
        background: transparent;
        border-radius: var(--m3-radius-full);
        display: flex;
        align-items: center;
        gap: 4px;
      }
      .progress-bar-bg::after {
        content: "";
        position: absolute;
        right: 2px;
        top: 50%;
        transform: translateY(-50%);
        width: 4px;
        height: 4px;
        border-radius: 50%;
        background: var(--m3-primary);
        pointer-events: none;
      }
      .progress-bar-fill {
        height: 100%;
        flex-shrink: 0;
        border-radius: var(--m3-radius-full);
        transition: width var(--m3-spatial-default), background-color var(--m3-effects-default);
      }
      .progress-bar-rest {
        flex: 1;
        min-width: 0;
        height: 100%;
        background: var(--m3-secondary-container);
        border-radius: var(--m3-radius-full);
      }

      .secondary-row {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        margin-top: 8px;
      }
      .secondary-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
        gap: 16px 12px;
      }
      .secondary-grid .secondary-item-gauge {
        flex: none;
      }
      .secondary-rings {
        display: flex;
        flex-wrap: wrap;
        gap: 16px;
        margin-top: 16px;
        justify-content: center;
      }

      .secondary-item {
        position: relative;
        overflow: hidden;
        min-height: 36px;
        padding: 4px 6px;
        border-radius: var(--m3-radius-sm);
        box-sizing: border-box;
        font-size: 0.9em;
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .secondary-item-gauge {
        margin-top: 4px;
      }
      .secondary-icon {
        width: 18px;
        height: 18px;
        --mdc-icon-size: 18px;
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--state-icon-color, var(--m3-on-surface-variant));
      }
      .secondary-name {
        color: var(--m3-on-surface-variant);
      }
      .secondary-value {
        font-weight: 600;
        font-size: 1.05em;
        font-variant-numeric: tabular-nums;
        color: var(--m3-on-surface);
      }
      .extra-info-sublabel {
        font-size: 0.75em;
        color: var(--m3-on-surface-variant);
        opacity: 0.85;
        margin-top: 2px;
      }
      
      .ring-wrapper {
        position: relative;
        overflow: hidden;
        padding: 6px;
        border-radius: var(--m3-radius-md);
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 6px;
      }
      .ring-container {
        position: relative;
        width: 50px;
        height: 50px;
      }
      .ring-svg {
        transform: rotate(-90deg);
        width: 100%;
        height: 100%;
      }
      .ring-bg {
        fill: none;
        stroke: var(--m3-surface-highest);
        stroke-width: 4;
      }
      .ring-fill {
        fill: none;
        stroke-width: 4;
        stroke-linecap: round;
        transition: stroke-dashoffset var(--m3-spatial-default);
      }
      .ring-value-container {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .ring-value {
        font-weight: 600;
        font-variant-numeric: tabular-nums;
        color: var(--m3-on-surface);
        text-align: center;
        line-height: 1;
      }
      .ring-label-wrapper {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        width: 100%;
      }
      .ring-label {
        font-size: 0.75em;
        color: var(--m3-on-surface-variant);
        text-align: left;
        max-width: 60px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .alerts-container {
        display: flex;
        gap: 6px;
        align-items: center;
        justify-content: flex-end;
        margin-bottom: 6px;
      }
      .status-icon-indicator {
        display: flex;
        justify-content: center;
        align-items: center;
        width: 24px;
        height: 24px;
        color: var(--state-icon-color, var(--m3-on-surface-variant));
      }
      .status-icon-indicator ha-state-icon {
        width: 20px;
        height: 20px;
      }
      .alert-indicator {
        position: relative;
        overflow: hidden;
        display: flex;
        justify-content: center;
        align-items: center;
        width: 24px;
        height: 24px;
        border-radius: var(--m3-radius-full);
        color: #ffffff;
        box-shadow: var(--md-sys-elevation-level1, 0 2px 4px rgba(0, 0, 0, 0.2));
        margin-left: 4px;
      }
      .alert-indicator ha-icon {
        width: 16px;
        height: 16px;
      }

      @media (prefers-reduced-motion: reduce) {
        *,
        *::before,
        *::after {
          animation-duration: 0.01ms !important;
          animation-iteration-count: 1 !important;
          transition-duration: 0.01ms !important;
        }
      }
    `;
  }
}

if (!customElements.get("passable-status-summary-card-editor")) {
  customElements.define("passable-status-summary-card-editor", StatusSummaryCardEditor);
}
if (!customElements.get("status-summary-card-editor")) {
  class LegacyStatusSummaryCardEditor extends StatusSummaryCardEditor {}
  customElements.define("status-summary-card-editor", LegacyStatusSummaryCardEditor);
}

if (!customElements.get("passable-status-summary-card")) {
  customElements.define("passable-status-summary-card", StatusSummaryCard);
}
if (!customElements.get("status-summary-card")) {
  class LegacyStatusSummaryCard extends StatusSummaryCard {}
  customElements.define("status-summary-card", LegacyStatusSummaryCard);
}

window.customCards = window.customCards || [];
window.customCards.push({
  type: "passable-status-summary-card",
  name: "Passable Status Summary Card",
  preview: true,
  documentationURL: "https://github.com/GBear09/passable-status-summary-card",
  description: "Universal status summary card featuring multi-entity status icons, quick actions, metric gauges, and dynamic alerts.",
});
