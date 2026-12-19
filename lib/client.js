window.__ModuleLoader__.load({
	id: "dsh-qqbot-suite-plus",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
		let _deepseek_ai_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");
		let react_dom = require("react-dom");
		//#region src/client/host.ts
		/** layout 读取出口：仅限 ctx.inject(['layout'], cb) 子 fiber 内调用。 */
		function hostLayout(ctx) {
			return ctx.layout;
		}
		/**
		* 席位注册的防御包装：旧宿主上席位名未知时注册抛错，仅损失该席位。
		*/
		function trySeat(register) {
			try {
				return register();
			} catch {
				return;
			}
		}
		function chain() {
			const disposers = [];
			let done = false;
			return {
				add(dispose) {
					if (dispose !== void 0) disposers.push(dispose);
				},
				run() {
					if (done) return;
					done = true;
					for (const dispose of disposers.reverse()) dispose();
				}
			};
		}
		//#endregion
		//#region node_modules/clsx/dist/clsx.mjs
		function r(e) {
			var t, f, n = "";
			if ("string" == typeof e || "number" == typeof e) n += e;
			else if ("object" == typeof e) if (Array.isArray(e)) {
				var o = e.length;
				for (t = 0; t < o; t++) e[t] && (f = r(e[t])) && (n && (n += " "), n += f);
			} else for (f in e) e[f] && (n && (n += " "), n += f);
			return n;
		}
		function clsx() {
			for (var e, t, f = 0, n = "", o = arguments.length; f < o; f++) (e = arguments[f]) && (t = r(e)) && (n && (n += " "), n += t);
			return n;
		}
		//#endregion
		//#region \0dsh-qqbot-css:D:\qq_bot\src\client\bind.module.css.js
		const styles$3 = {
			"imqb-field": "gz8JHW_imqb-field",
			"imqb-danger": "gz8JHW_imqb-danger",
			"imqb-form--credentials": "gz8JHW_imqb-form--credentials",
			"imqb-form": "gz8JHW_imqb-form",
			"imqb-connection-detail": "gz8JHW_imqb-connection-detail",
			"imqb-scanned-veil": "gz8JHW_imqb-scanned-veil",
			"imqb-pluginPageContent": "gz8JHW_imqb-pluginPageContent",
			"imqb-connection-state": "gz8JHW_imqb-connection-state",
			"imqb-hint": "gz8JHW_imqb-hint",
			"imqb-connection": "gz8JHW_imqb-connection",
			"imqb-scanned-title": "gz8JHW_imqb-scanned-title",
			"imqb-status-actions": "gz8JHW_imqb-status-actions",
			"imqb-link": "gz8JHW_imqb-link",
			"imqb-qr": "gz8JHW_imqb-qr",
			"imqb-connection--online": "gz8JHW_imqb-connection--online",
			"imqb-connection--offline": "gz8JHW_imqb-connection--offline",
			"imqb-status-meta": "gz8JHW_imqb-status-meta",
			"imqb-connection-action": "gz8JHW_imqb-connection-action",
			"imqb-error": "gz8JHW_imqb-error",
			"imqb-qqicon": "gz8JHW_imqb-qqicon",
			"imqb-account": "gz8JHW_imqb-account",
			"imqb-pluginPage": "gz8JHW_imqb-pluginPage",
			"imqb-status-row": "gz8JHW_imqb-status-row",
			"imqb-panel": "gz8JHW_imqb-panel",
			"imqb-status": "gz8JHW_imqb-status",
			"imqb-row": "gz8JHW_imqb-row",
			"imqb-status-title": "gz8JHW_imqb-status-title",
			"imqb-scanned-qr": "gz8JHW_imqb-scanned-qr",
			"imqb-connection-ping": "gz8JHW_imqb-connection-ping",
			"imqb-icon": "gz8JHW_imqb-icon",
			"imqb-version-row": "gz8JHW_imqb-version-row",
			"imqb-title": "gz8JHW_imqb-title",
			"imqb-status-icon": "gz8JHW_imqb-status-icon",
			"imqb-pageTitle": "gz8JHW_imqb-pageTitle",
			"imqb-status-sub": "gz8JHW_imqb-status-sub",
			"imqb-mono": "gz8JHW_imqb-mono",
			"imqb-connection--pending": "gz8JHW_imqb-connection--pending",
			"imqb-pageDescription": "gz8JHW_imqb-pageDescription",
			"imqb-scanned": "gz8JHW_imqb-scanned",
			"imqb-credentialsModal": "gz8JHW_imqb-credentialsModal",
			"imqb-connection-indicator": "gz8JHW_imqb-connection-indicator",
			"imqb-scanned-sub": "gz8JHW_imqb-scanned-sub"
		};
		styles$3.__css = ".gz8JHW_imqb-panel {\n  text-align: center;\n  font: var(--dsw-font-xs-13);\n  color: var(--dsw-alias-label-primary);\n  font-family: var(--dsw-font-family);\n  flex-direction: column;\n  justify-content: center;\n  align-items: center;\n  gap: 12px;\n  padding: 24px 16px;\n  display: flex;\n}\n\n.gz8JHW_imqb-title {\n  font: var(--dsw-font-base-strong-16);\n  margin: 0;\n}\n\n.gz8JHW_imqb-hint {\n  color: var(--dsw-alias-label-secondary);\n  margin: 0;\n  line-height: 1.6;\n}\n\n.gz8JHW_imqb-mono {\n  font: var(--dsw-font-xs-13);\n  font-family: var(--ds-font-family-code);\n}\n\n.gz8JHW_imqb-link {\n  font: var(--dsw-font-xxs-strong-12);\n  color: var(--dsw-alias-link);\n  text-decoration: none;\n}\n\n@media (hover: hover) {\n  .gz8JHW_imqb-link:hover {\n    text-underline-offset: 3px;\n    text-decoration: underline dotted;\n  }\n}\n\n.gz8JHW_imqb-link:focus-visible {\n  text-underline-offset: 3px;\n  text-decoration: underline dotted;\n}\n\n.gz8JHW_imqb-icon {\n  font: var(--dsw-font-h2-32);\n}\n\n.gz8JHW_imqb-qr {\n  box-sizing: content-box;\n  border-radius: var(--dsw-radius-lg);\n  max-width: calc(100% - 16px);\n  height: auto;\n  padding: 8px;\n}\n\n.gz8JHW_imqb-panel {\n  overflow-wrap: anywhere;\n  min-width: 0;\n  max-width: 100%;\n}\n\n.gz8JHW_imqb-row {\n  flex-wrap: wrap;\n  justify-content: center;\n  gap: 10px;\n  display: flex;\n}\n\n.gz8JHW_imqb-pluginPage {\n  box-sizing: border-box;\n  width: 100%;\n  max-width: 100%;\n  height: 100%;\n  min-height: 0;\n  padding: 24px clamp(16px, 4vw, 48px) max(24px, env(safe-area-inset-bottom, 0px));\n  color: var(--dsw-alias-label-primary);\n  font-family: var(--dsw-font-family);\n  background: var(--dsw-alias-bg-layer-1);\n  flex-direction: column;\n  display: flex;\n  overflow: hidden;\n}\n\n.gz8JHW_imqb-pluginPageContent {\n  box-sizing: border-box;\n  flex: 1;\n  width: 100%;\n  min-width: 0;\n  max-width: 680px;\n  min-height: 0;\n  margin: 0 auto;\n  display: flex;\n}\n\n.gz8JHW_imqb-pluginPageContent > * {\n  flex: 1;\n  width: 100%;\n  min-width: 0;\n  min-height: 0;\n}\n\n.gz8JHW_imqb-pageTitle {\n  font: var(--dsw-font-l-20);\n  margin: 0 0 12px;\n}\n\n.gz8JHW_imqb-pageDescription {\n  font: var(--dsw-font-xs-13);\n  color: var(--dsw-alias-label-secondary);\n  margin: 0 0 16px;\n}\n\n.gz8JHW_imqb-form {\n  box-sizing: border-box;\n  flex-direction: column;\n  gap: 12px;\n  width: min(320px, 100%);\n  display: flex;\n}\n\n.gz8JHW_imqb-credentialsModal {\n  width: min(440px, 100%);\n  max-height: 100%;\n  overflow: hidden;\n}\n\n.gz8JHW_imqb-form--credentials {\n  gap: 16px;\n  width: 100%;\n}\n\n.gz8JHW_imqb-form--credentials .gz8JHW_imqb-field {\n  gap: 6px;\n  line-height: 1.5;\n}\n\n.gz8JHW_imqb-form--credentials .gz8JHW_imqb-field > span {\n  box-sizing: border-box;\n}\n\n.gz8JHW_imqb-field {\n  text-align: left;\n  font: var(--dsw-font-xs-13);\n  flex-direction: column;\n  gap: 5px;\n  display: flex;\n}\n\n.gz8JHW_imqb-error {\n  font: var(--dsw-font-xxs-12);\n  overflow-wrap: anywhere;\n  color: var(--dsw-alias-state-error-primary);\n  margin: 0;\n}\n\n.gz8JHW_imqb-status {\n  text-align: left;\n  font: var(--dsw-font-xs-13);\n  color: var(--dsw-alias-label-primary);\n  flex-direction: column;\n  display: flex;\n}\n\n.gz8JHW_imqb-status-row {\n  align-items: center;\n  gap: 12px;\n  padding: 12px 0;\n  display: flex;\n}\n\n.gz8JHW_imqb-status-icon {\n  font: var(--dsw-font-l-24);\n  flex: none;\n}\n\n.gz8JHW_imqb-qqicon {\n  flex: none;\n  display: block;\n}\n\n.gz8JHW_imqb-status-meta {\n  flex-direction: column;\n  flex: 1;\n  gap: 2px;\n  min-width: 0;\n  display: flex;\n}\n\n.gz8JHW_imqb-status-title {\n  font: var(--dsw-font-s-strong-14);\n  margin: 0;\n}\n\n.gz8JHW_imqb-version-row {\n  text-align: right;\n  font: var(--dsw-font-xxs-12);\n  color: var(--dsw-alias-label-tertiary);\n  font-variant-numeric: tabular-nums;\n  flex: 100%;\n  justify-content: flex-end;\n  align-items: baseline;\n  gap: 12px;\n  margin: 0;\n  padding-top: 8px;\n  display: flex;\n}\n\n.gz8JHW_imqb-status-sub {\n  font: var(--dsw-font-xxs-12);\n  color: var(--dsw-alias-label-tertiary);\n  overflow-wrap: anywhere;\n  margin: 0;\n}\n\n.gz8JHW_imqb-status-actions {\n  align-items: center;\n  gap: 8px;\n  padding: 4px 0 12px;\n  display: flex;\n}\n\n.gz8JHW_imqb-connection {\n  border-bottom: .5px solid var(--dsw-alias-border-l2);\n  gap: 4px;\n  padding: 10px 0 4px;\n  display: grid;\n}\n\n.gz8JHW_imqb-connection-state {\n  font: var(--dsw-font-xs-13);\n  align-items: center;\n  gap: 7px;\n  display: flex;\n}\n\n.gz8JHW_imqb-connection-indicator {\n  corner-shape: round;\n  background: currentColor;\n  border-radius: 50%;\n  flex: none;\n  width: 8px;\n  height: 8px;\n}\n\n.gz8JHW_imqb-connection--online {\n  color: var(--dsw-alias-state-success-primary);\n}\n\n.gz8JHW_imqb-connection--offline {\n  color: var(--dsw-alias-state-error-primary);\n}\n\n.gz8JHW_imqb-connection--pending {\n  color: var(--dsw-alias-label-secondary);\n}\n\n.gz8JHW_imqb-connection-ping {\n  font-variant-numeric: tabular-nums;\n  color: var(--dsw-alias-label-secondary);\n  margin-left: auto;\n}\n\n.gz8JHW_imqb-connection-detail, .gz8JHW_imqb-connection-action {\n  font: var(--dsw-font-xxs-12);\n  overflow-wrap: anywhere;\n  margin: 0;\n}\n\n.gz8JHW_imqb-connection-detail {\n  color: var(--dsw-alias-label-secondary);\n}\n\n.gz8JHW_imqb-connection-action {\n  color: var(--dsw-alias-state-error-primary);\n}\n\n.gz8JHW_imqb-account {\n  border-bottom: .5px solid var(--dsw-alias-border-l2);\n  flex-wrap: wrap;\n  align-items: center;\n  column-gap: 24px;\n  padding-bottom: 12px;\n  display: flex;\n}\n\n.gz8JHW_imqb-account > .gz8JHW_imqb-status-row {\n  flex: 240px;\n  min-width: 0;\n}\n\n.gz8JHW_imqb-account > .gz8JHW_imqb-status-actions {\n  flex-wrap: wrap;\n  padding: 12px 0;\n}\n\n.gz8JHW_imqb-scanned {\n  display: inline-block;\n  position: relative;\n}\n\n.gz8JHW_imqb-scanned-qr {\n  border-radius: var(--dsw-radius-lg);\n  filter: blur(6px) saturate(.6);\n  opacity: .55;\n  padding: 8px;\n  display: block;\n}\n\n.gz8JHW_imqb-scanned-veil {\n  text-align: center;\n  flex-direction: column;\n  justify-content: center;\n  align-items: center;\n  gap: 6px;\n  display: flex;\n  position: absolute;\n  inset: 0;\n}\n\n.gz8JHW_imqb-scanned-title {\n  font: var(--dsw-font-s-strong-14);\n  margin: 0;\n}\n\n.gz8JHW_imqb-scanned-sub {\n  font: var(--dsw-font-xxs-12);\n  color: var(--dsw-alias-label-secondary);\n  margin: 0;\n}\n\n.gz8JHW_imqb-danger {\n  color: var(--dsw-alias-state-error-primary);\n}\n\n.gz8JHW_imqb-field > span {\n  width: 100%;\n}\n";
		//#endregion
		//#region \0dsh-qqbot-css:D:\qq_bot\src\client\config.module.css.js
		const styles$2 = {
			"imqb-cfg-directory-feedback": "cmtpLG_imqb-cfg-directory-feedback",
			"imqb-cfg-select-chevron": "cmtpLG_imqb-cfg-select-chevron",
			"imqb-cfg-input": "cmtpLG_imqb-cfg-input",
			"imqb-cfg-group-title": "cmtpLG_imqb-cfg-group-title",
			"imqb-cfg-number": "cmtpLG_imqb-cfg-number",
			"imqb-cfg-control": "cmtpLG_imqb-cfg-control",
			"imqb-cfg-hint": "cmtpLG_imqb-cfg-hint",
			"imqb-cfg-command-list": "cmtpLG_imqb-cfg-command-list",
			"imqb-cfg-select-trigger": "cmtpLG_imqb-cfg-select-trigger",
			"imqb-cfg-footer-actions": "cmtpLG_imqb-cfg-footer-actions",
			"imqb-cfg-summary": "cmtpLG_imqb-cfg-summary",
			"imqb-cmd-error": "cmtpLG_imqb-cmd-error",
			"imqb-cmd-cmdContent": "cmtpLG_imqb-cmd-cmdContent",
			"imqb-cmd-cmdGroup": "cmtpLG_imqb-cmd-cmdGroup",
			"imqb-cmd-cmdRow": "cmtpLG_imqb-cmd-cmdRow",
			"imqb-cfg-roots": "cmtpLG_imqb-cfg-roots",
			"imqb-cfg-feedback": "cmtpLG_imqb-cfg-feedback",
			"imqb-cmd-cmdList": "cmtpLG_imqb-cmd-cmdList",
			"imqb-cfg-note": "cmtpLG_imqb-cfg-note",
			"imqb-cfg-textarea": "cmtpLG_imqb-cfg-textarea",
			"imqb-cfg-caption": "cmtpLG_imqb-cfg-caption",
			"imqb-cfg-panel": "cmtpLG_imqb-cfg-panel",
			"imqb-cmd-hint": "cmtpLG_imqb-cmd-hint",
			"imqb-cmd-inline": "cmtpLG_imqb-cmd-inline",
			"imqb-cfg-tabs": "cmtpLG_imqb-cfg-tabs",
			"imqb-cfg-quantity": "cmtpLG_imqb-cfg-quantity",
			"imqb-cfg-label": "cmtpLG_imqb-cfg-label",
			"imqb-cfg-help": "cmtpLG_imqb-cfg-help",
			"imqb-cfg-note--error": "cmtpLG_imqb-cfg-note--error",
			"imqb-cfg-note--ok": "cmtpLG_imqb-cfg-note--ok",
			"imqb-cfg-loading": "cmtpLG_imqb-cfg-loading",
			"imqb-cfg-fields": "cmtpLG_imqb-cfg-fields",
			"imqb-cfg-details": "cmtpLG_imqb-cfg-details",
			"imqb-cfg-footer": "cmtpLG_imqb-cfg-footer",
			"imqb-cfg-form": "cmtpLG_imqb-cfg-form",
			"imqb-cfg-field": "cmtpLG_imqb-cfg-field",
			"imqb-cfg-field--last": "cmtpLG_imqb-cfg-field--last",
			"imqb-cfg-persona-manager-select": "cmtpLG_imqb-cfg-persona-manager-select",
			"imqb-cfg-persona-manager": "cmtpLG_imqb-cfg-persona-manager",
			"imqb-cfg-root-error": "cmtpLG_imqb-cfg-root-error",
			"imqb-cfg-root-entry": "cmtpLG_imqb-cfg-root-entry",
			"imqb-cfg-layout": "cmtpLG_imqb-cfg-layout"
		};
		styles$2.__css = ".cmtpLG_imqb-cfg-layout {\n  box-sizing: border-box;\n  grid-template-rows: auto minmax(0, 1fr) auto;\n  grid-template-columns: minmax(0, 1fr);\n  width: 100%;\n  min-width: 0;\n  max-width: 100%;\n  height: 100%;\n  min-height: 0;\n  display: grid;\n  overflow: hidden;\n}\n\n.cmtpLG_imqb-cfg-tabs, .cmtpLG_imqb-cfg-panel, .cmtpLG_imqb-cfg-footer {\n  min-width: 0;\n}\n\n.cmtpLG_imqb-cfg-layout {\n  --imqb-form-gutter: clamp(8px, 2%, 16px);\n}\n\n.cmtpLG_imqb-cfg-panel {\n  overscroll-behavior: contain;\n  box-sizing: border-box;\n  min-width: 0;\n  max-width: 100%;\n  min-height: 0;\n  padding: 0 var(--imqb-form-gutter) 6px;\n  overflow: hidden auto;\n  container-type: inline-size;\n}\n\n.cmtpLG_imqb-cfg-layout {\n  background: var(--dsw-alias-bg-layer-1);\n  overflow-wrap: anywhere;\n}\n\n.cmtpLG_imqb-cfg-panel input, .cmtpLG_imqb-cfg-panel select, .cmtpLG_imqb-cfg-panel textarea, .cmtpLG_imqb-cfg-panel .cmtpLG_imqb-cfg-input, .cmtpLG_imqb-cfg-panel .cmtpLG_imqb-cfg-number {\n  box-sizing: border-box;\n  min-width: 0;\n  max-width: 100%;\n}\n\n.cmtpLG_imqb-cfg-layout > .cmtpLG_imqb-cfg-tabs, .cmtpLG_imqb-cfg-layout > .cmtpLG_imqb-cfg-footer {\n  padding-inline: var(--imqb-form-gutter);\n}\n\n.cmtpLG_imqb-cfg-layout .cmtpLG_imqb-cfg-footer {\n  margin-top: 0;\n}\n\n.cmtpLG_imqb-cfg-form {\n  box-sizing: border-box;\n  width: 100%;\n  min-width: 0;\n  max-width: 100%;\n  color: var(--dsw-alias-label-primary);\n  flex-direction: column;\n  display: flex;\n}\n\n.cmtpLG_imqb-cfg-tabs {\n  border-bottom: .5px solid var(--dsw-alias-border-l2);\n  box-sizing: border-box;\n  min-width: 0;\n  max-width: 100%;\n}\n\n.cmtpLG_imqb-cfg-tabs [role=\"tab\"] {\n  white-space: nowrap;\n}\n\n.cmtpLG_imqb-cfg-quantity {\n  justify-content: flex-end;\n  align-items: center;\n  gap: 8px;\n  min-width: 0;\n  display: flex;\n}\n\n.cmtpLG_imqb-cfg-number {\n  width: 84px;\n}\n\n.cmtpLG_imqb-cfg-select-trigger {\n  box-sizing: border-box;\n  border-radius: var(--dsw-radius-md);\n  background: var(--dsw-alias-bg-module-platform);\n  min-width: 124px;\n  max-width: 100%;\n  height: 36px;\n  color: var(--dsw-alias-label-primary);\n  font: var(--dsw-font-s-14);\n  text-align: left;\n  cursor: pointer;\n  border: 0;\n  justify-content: space-between;\n  align-items: center;\n  gap: 12px;\n  padding: 0 14px;\n  display: inline-flex;\n}\n\n@media (hover: hover) {\n  .cmtpLG_imqb-cfg-select-trigger:hover {\n    background: var(--dsw-alias-interactive-bg-hover);\n  }\n}\n\n.cmtpLG_imqb-cfg-select-trigger:focus-visible {\n  outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color);\n  outline-offset: 2px;\n}\n\n.cmtpLG_imqb-cfg-select-chevron {\n  flex: none;\n}\n\n.cmtpLG_imqb-cfg-select-trigger .cmtpLG_imqb-cfg-select-chevron {\n  width: 14px;\n  height: 14px;\n}\n\n.cmtpLG_imqb-cfg-fields {\n  box-sizing: border-box;\n  border: 0;\n  width: 100%;\n  min-width: 0;\n  max-width: 100%;\n  margin: 0;\n  padding: 0;\n}\n\n.cmtpLG_imqb-cfg-group-title {\n  font: var(--dsw-font-xxs-strong-12);\n  color: var(--dsw-alias-label-secondary);\n  padding: 14px 0 2px;\n}\n\n.cmtpLG_imqb-cfg-field {\n  border-bottom: .5px solid var(--dsw-alias-border-l2);\n  grid-template-columns: minmax(0, 1fr) minmax(0, 46%);\n  align-items: center;\n  gap: 24px;\n  min-width: 0;\n  padding: 16px 0;\n  display: grid;\n}\n\n.cmtpLG_imqb-cfg-field.cmtpLG_imqb-cfg-field--last {\n  border-bottom: none;\n}\n\n.cmtpLG_imqb-cfg-caption, .cmtpLG_imqb-cfg-control {\n  flex-direction: column;\n  gap: 4px;\n  min-width: 0;\n  display: flex;\n}\n\n.cmtpLG_imqb-cfg-control {\n  align-items: flex-end;\n  gap: 6px;\n}\n\n.cmtpLG_imqb-cfg-control > * {\n  box-sizing: border-box;\n  min-width: 0;\n  max-width: 100%;\n}\n\n.cmtpLG_imqb-cfg-control > .cmtpLG_imqb-cfg-input, .cmtpLG_imqb-cfg-control > .cmtpLG_imqb-cfg-textarea {\n  width: 100%;\n}\n\n.cmtpLG_imqb-cfg-label {\n  font: var(--dsw-font-s-14);\n  color: var(--dsw-alias-label-primary);\n}\n\n.cmtpLG_imqb-cfg-help {\n  font: var(--dsw-font-xxs-12);\n  color: var(--dsw-alias-label-secondary);\n  margin: 0;\n}\n\n.cmtpLG_imqb-cfg-hint {\n  font: var(--dsw-font-xxs-12);\n  color: var(--dsw-alias-label-tertiary);\n  margin: 0;\n}\n\n.cmtpLG_imqb-cfg-command-list {\n  flex-wrap: wrap;\n  gap: 6px;\n  display: flex;\n}\n\n.cmtpLG_imqb-cfg-command-list code {\n  overflow-wrap: anywhere;\n  border-radius: var(--dsw-radius-sm);\n  background: var(--dsw-alias-bg-layer-2);\n  max-width: 100%;\n  color: var(--dsw-alias-label-primary);\n  font: var(--dsw-font-xxs-12);\n  padding: 5px 8px;\n}\n\n.cmtpLG_imqb-cfg-persona-manager {\n  flex-wrap: wrap;\n  justify-content: flex-end;\n  align-items: center;\n  gap: 8px;\n  width: 100%;\n  min-width: 0;\n  display: flex;\n}\n\n.cmtpLG_imqb-cfg-persona-manager-select {\n  flex: 180px;\n}\n\n.cmtpLG_imqb-cfg-textarea {\n  box-sizing: border-box;\n  resize: vertical;\n  border: .5px solid var(--dsw-alias-border-l4);\n  border-radius: var(--dsw-radius-md);\n  background: var(--dsw-alias-bg-layer-3);\n  width: 100%;\n  min-height: 68px;\n  font: inherit;\n  color: var(--dsw-alias-label-primary);\n  padding: 8px 12px;\n  line-height: 1.5;\n}\n\n.cmtpLG_imqb-cfg-textarea:focus-visible {\n  outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color);\n  outline-offset: 2px;\n}\n\n@media (pointer: coarse) {\n  .cmtpLG_imqb-cfg-textarea {\n    font-size: 16px;\n  }\n}\n\n.cmtpLG_imqb-cfg-roots {\n  flex-direction: column;\n  align-items: stretch;\n  gap: 8px;\n  width: 100%;\n  min-width: 0;\n  display: flex;\n}\n\n.cmtpLG_imqb-cfg-root-entry {\n  grid-template-columns: minmax(0, 1fr) auto;\n  align-items: center;\n  gap: 6px 8px;\n  min-width: 0;\n  display: grid;\n}\n\n.cmtpLG_imqb-cfg-root-error {\n  color: var(--dsw-alias-state-error-primary);\n  font: var(--dsw-font-xxs-12);\n  grid-column: 1 / -1;\n  margin: 0;\n}\n\n.cmtpLG_imqb-cfg-footer {\n  border-top: .5px solid var(--dsw-alias-border-l2);\n  background: var(--dsw-alias-bg-layer-1);\n  box-sizing: border-box;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 8px;\n  min-width: 0;\n  max-width: 100%;\n  margin-top: 16px;\n  padding: 12px 0;\n  display: flex;\n}\n\n.cmtpLG_imqb-cfg-footer-actions {\n  align-items: center;\n  gap: 8px;\n  min-width: 0;\n  margin-left: auto;\n  display: flex;\n}\n\n.cmtpLG_imqb-cfg-feedback {\n  align-items: center;\n  gap: 12px;\n  padding: 12px 0;\n  display: flex;\n}\n\n.cmtpLG_imqb-cfg-feedback p {\n  flex: 1;\n  min-width: 0;\n}\n\n.cmtpLG_imqb-cfg-form .cmtpLG_imqb-cmd-inline {\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 8px;\n  display: flex;\n}\n\n.cmtpLG_imqb-cfg-form .cmtpLG_imqb-cmd-hint {\n  color: var(--dsw-alias-label-secondary);\n  font: var(--dsw-font-xxs-12);\n}\n\n.cmtpLG_imqb-cfg-form .cmtpLG_imqb-cmd-error {\n  color: var(--dsw-alias-state-error-primary);\n  font: var(--dsw-font-xxs-12);\n}\n\n.cmtpLG_imqb-cfg-form .cmtpLG_imqb-cmd-cmdList {\n  margin: 12px 0;\n}\n\n.cmtpLG_imqb-cfg-form .cmtpLG_imqb-cmd-cmdContent {\n  font: var(--dsw-font-xs-13);\n  color: var(--dsw-alias-label-secondary);\n  padding: 4px 0 4px 22px;\n}\n\n.cmtpLG_imqb-cfg-form .cmtpLG_imqb-cmd-cmdGroup + .cmtpLG_imqb-cmd-cmdGroup {\n  margin-top: 16px;\n}\n\n.cmtpLG_imqb-cfg-form .cmtpLG_imqb-cmd-cmdGroup > strong {\n  font: var(--dsw-font-xxs-strong-12);\n  color: var(--dsw-alias-label-secondary);\n}\n\n.cmtpLG_imqb-cfg-form .cmtpLG_imqb-cmd-cmdRow {\n  overflow-wrap: anywhere;\n  flex-wrap: wrap;\n  align-items: baseline;\n  gap: 4px 8px;\n  margin-top: 8px;\n  display: flex;\n}\n\n.cmtpLG_imqb-cfg-form .cmtpLG_imqb-cmd-cmdRow > code {\n  border-radius: var(--dsw-radius-sm);\n  background: var(--dsw-alias-bg-layer-2);\n  color: var(--dsw-alias-label-primary);\n  font: var(--dsw-font-xxs-12);\n  padding: 1px 6px;\n}\n\n.cmtpLG_imqb-cfg-details {\n  border-top: .5px solid var(--dsw-alias-border-l2);\n  margin-top: 12px;\n}\n\n.cmtpLG_imqb-cfg-summary {\n  font: var(--dsw-font-xs-strong-13);\n  cursor: pointer;\n  padding: 16px 0;\n}\n\n.cmtpLG_imqb-cfg-summary::marker {\n  color: var(--dsw-alias-label-tertiary);\n}\n\n.cmtpLG_imqb-cfg-summary:focus-visible {\n  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color);\n  outline-offset: 2px;\n  border-radius: var(--dsw-radius-sm);\n}\n\n.cmtpLG_imqb-cfg-directory-feedback {\n  align-items: flex-start;\n  gap: 8px;\n  display: flex;\n}\n\n.cmtpLG_imqb-cfg-directory-feedback p {\n  overflow-wrap: anywhere;\n  flex: 1;\n  min-width: 0;\n}\n\n@container (width <= 440px) {\n  .cmtpLG_imqb-cfg-field {\n    grid-template-columns: minmax(0, 1fr);\n    gap: 8px;\n  }\n\n  .cmtpLG_imqb-cfg-control {\n    align-items: flex-start;\n  }\n}\n\n@media (width <= 480px) {\n  .cmtpLG_imqb-cfg-note {\n    flex-basis: 100%;\n  }\n}\n\n.cmtpLG_imqb-cfg-note {\n  min-width: 0;\n  font: var(--dsw-font-xxs-12);\n  color: var(--dsw-alias-label-tertiary);\n  flex: 1;\n  margin: 0;\n}\n\n.cmtpLG_imqb-cfg-note--error {\n  color: var(--dsw-alias-state-error-primary);\n}\n\n.cmtpLG_imqb-cfg-note--ok {\n  color: var(--dsw-alias-label-secondary);\n}\n\n.cmtpLG_imqb-cfg-loading {\n  padding-block: 12px;\n}\n\n.cmtpLG_imqb-cfg-input {\n  width: 100%;\n}\n";
		//#endregion
		//#region \0dsh-qqbot-css:D:\qq_bot\src\client\pairing.module.css.js
		const styles$1 = {
			"imqb-pairTitle": "DnmcZa_imqb-pairTitle",
			"imqb-pairIdentity": "DnmcZa_imqb-pairIdentity",
			"imqb-pairHeader": "DnmcZa_imqb-pairHeader",
			"imqb-pairMemberEdit": "DnmcZa_imqb-pairMemberEdit",
			"imqb-pairCopy": "DnmcZa_imqb-pairCopy",
			"imqb-pairModal": "DnmcZa_imqb-pairModal",
			"imqb-pairResults": "DnmcZa_imqb-pairResults",
			"imqb-pairCodeCard": "DnmcZa_imqb-pairCodeCard",
			"imqb-pairCodeMain": "DnmcZa_imqb-pairCodeMain",
			"imqb-pairCodeMeta": "DnmcZa_imqb-pairCodeMeta",
			"imqb-pair": "DnmcZa_imqb-pair",
			"imqb-pairMemberMeta": "DnmcZa_imqb-pairMemberMeta",
			"imqb-pairSectionTitle": "DnmcZa_imqb-pairSectionTitle",
			"imqb-pairExample": "DnmcZa_imqb-pairExample",
			"imqb-pairMembers": "DnmcZa_imqb-pairMembers",
			"imqb-pairSteps": "DnmcZa_imqb-pairSteps",
			"imqb-pairMemberName": "DnmcZa_imqb-pairMemberName",
			"imqb-pairMemberEditInput": "DnmcZa_imqb-pairMemberEditInput",
			"imqb-pairTextarea": "DnmcZa_imqb-pairTextarea",
			"imqb-pairMemberMain": "DnmcZa_imqb-pairMemberMain",
			"imqb-pairMemberActions": "DnmcZa_imqb-pairMemberActions",
			"imqb-pairHint": "DnmcZa_imqb-pairHint",
			"imqb-pairMemberOpenId": "DnmcZa_imqb-pairMemberOpenId",
			"imqb-pairDialog": "DnmcZa_imqb-pairDialog",
			"imqb-pairResultState": "DnmcZa_imqb-pairResultState",
			"imqb-pairToolbar": "DnmcZa_imqb-pairToolbar",
			"imqb-pairFooter": "DnmcZa_imqb-pairFooter",
			"imqb-pairResult": "DnmcZa_imqb-pairResult",
			"imqb-pairError": "DnmcZa_imqb-pairError",
			"imqb-pairResultTitle": "DnmcZa_imqb-pairResultTitle",
			"imqb-pairCodeValue": "DnmcZa_imqb-pairCodeValue",
			"imqb-pairCodeActions": "DnmcZa_imqb-pairCodeActions",
			"imqb-pairCount": "DnmcZa_imqb-pairCount",
			"imqb-pairResultList": "DnmcZa_imqb-pairResultList",
			"imqb-pairMember": "DnmcZa_imqb-pairMember",
			"imqb-pairManual": "DnmcZa_imqb-pairManual"
		};
		styles$1.__css = ".DnmcZa_imqb-pair {\n  border: .5px solid var(--dsw-alias-settings-card-stroke);\n  border-radius: var(--dsw-radius-xl);\n  background: var(--dsw-alias-settings-card-fill);\n  min-width: 0;\n  color: var(--dsw-alias-label-primary);\n  font: var(--dsw-font-xs-13);\n  gap: 10px;\n  margin: 4px 0 16px;\n  padding: 12px;\n  display: grid;\n  container-type: inline-size;\n}\n\n.DnmcZa_imqb-pairHeader, .DnmcZa_imqb-pairToolbar, .DnmcZa_imqb-pairMemberActions, .DnmcZa_imqb-pairMemberEdit {\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 6px;\n  display: flex;\n}\n\n.DnmcZa_imqb-pairHeader {\n  gap: 12px;\n}\n\n.DnmcZa_imqb-pairTitle {\n  min-width: 0;\n  font: var(--dsw-font-xs-strong-13);\n  align-items: baseline;\n  gap: 6px;\n  display: flex;\n}\n\n.DnmcZa_imqb-pairTitle strong {\n  font-weight: inherit;\n}\n\n.DnmcZa_imqb-pairCount, .DnmcZa_imqb-pairHint, .DnmcZa_imqb-pairMemberMeta {\n  font: var(--dsw-font-xxs-12);\n  color: var(--dsw-alias-label-secondary);\n}\n\n.DnmcZa_imqb-pairToolbar {\n  margin-left: auto;\n}\n\n.DnmcZa_imqb-pairHint {\n  overflow-wrap: anywhere;\n  margin: 0;\n}\n\n.DnmcZa_imqb-pairHint[role=\"status\"] {\n  white-space: pre-line;\n}\n\n.DnmcZa_imqb-pairError {\n  color: var(--dsw-alias-state-error-primary);\n  font: var(--dsw-font-xxs-12);\n  margin: 0;\n}\n\n.DnmcZa_imqb-pairMembers {\n  margin: 0;\n  padding: 0;\n  list-style: none;\n}\n\n.DnmcZa_imqb-pairMember {\n  border-top: .5px solid var(--dsw-alias-border-l2);\n  grid-template-columns: minmax(0, 1fr) auto;\n  align-items: center;\n  gap: 12px;\n  padding: 12px 0 2px;\n  display: grid;\n}\n\n.DnmcZa_imqb-pairMember + .DnmcZa_imqb-pairMember {\n  margin-top: 10px;\n}\n\n.DnmcZa_imqb-pairMemberMain {\n  gap: 4px;\n  min-width: 0;\n  display: grid;\n}\n\n.DnmcZa_imqb-pairMemberName {\n  font: var(--dsw-font-xs-strong-13);\n  overflow-wrap: anywhere;\n}\n\n.DnmcZa_imqb-pairIdentity {\n  align-items: center;\n  gap: 6px;\n  min-width: 0;\n  display: flex;\n}\n\n.DnmcZa_imqb-pairMemberOpenId {\n  min-width: 0;\n  font: var(--dsw-font-xxs-12);\n  font-family: var(--ds-font-family-code);\n  color: var(--dsw-alias-label-secondary);\n  overflow-wrap: anywhere;\n  user-select: text;\n}\n\n.DnmcZa_imqb-pairCopy {\n  flex: none;\n}\n\n.DnmcZa_imqb-pairMemberEdit {\n  justify-content: flex-end;\n  max-width: 280px;\n}\n\n.DnmcZa_imqb-pairMemberEdit > .DnmcZa_imqb-pairMemberEditInput:first-child {\n  flex: 120px;\n  min-width: 0;\n}\n\n.DnmcZa_imqb-pairDialog {\n  color: var(--dsw-alias-label-primary);\n  gap: 12px;\n  display: grid;\n}\n\n.DnmcZa_imqb-pairSectionTitle {\n  font: var(--dsw-font-xs-strong-13);\n  margin: 0;\n}\n\n.DnmcZa_imqb-pairSteps {\n  font: var(--dsw-font-xxs-12);\n  color: var(--dsw-alias-label-secondary);\n  margin: 0;\n  padding-left: 18px;\n}\n\n.DnmcZa_imqb-pairExample {\n  border-radius: var(--dsw-radius-lg);\n  background: var(--dsw-alias-bg-layer-2);\n  white-space: pre-wrap;\n  font: var(--dsw-font-xxs-12);\n  overflow-wrap: anywhere;\n  margin: 0;\n  padding: 8px 10px;\n}\n\n.DnmcZa_imqb-pairTextarea {\n  box-sizing: border-box;\n  border: .5px solid var(--dsw-alias-border-l4);\n  border-radius: var(--dsw-radius-md);\n  background: var(--dsw-alias-bg-layer-3);\n  width: 100%;\n  font: inherit;\n  color: var(--dsw-alias-label-primary);\n  resize: vertical;\n  padding: 8px 10px;\n  line-height: 1.5;\n}\n\n.DnmcZa_imqb-pairTextarea:focus-visible {\n  outline: 2px solid var(--dsw-focus-ring-color);\n  outline-offset: 2px;\n}\n\n@media (pointer: coarse) {\n  .DnmcZa_imqb-pairTextarea {\n    font-size: 16px;\n  }\n}\n\n.DnmcZa_imqb-pairModal {\n  width: min(560px, 100vw - 32px);\n  max-height: 100%;\n  overflow: hidden;\n}\n\n.DnmcZa_imqb-pairManual {\n  gap: 10px;\n  padding: 8px 0;\n  display: grid;\n}\n\n.DnmcZa_imqb-pairResults {\n  border-top: .5px solid var(--dsw-alias-border-l2);\n  gap: 10px;\n  padding-top: 12px;\n  display: grid;\n}\n\n.DnmcZa_imqb-pairResultList {\n  max-height: 240px;\n  margin: 0;\n  padding: 0;\n  list-style: none;\n  overflow-y: auto;\n}\n\n.DnmcZa_imqb-pairResult {\n  gap: 4px;\n  padding: 10px 0;\n  display: grid;\n}\n\n.DnmcZa_imqb-pairResult + .DnmcZa_imqb-pairResult {\n  border-top: .5px solid var(--dsw-alias-border-l2);\n}\n\n.DnmcZa_imqb-pairResultTitle, .DnmcZa_imqb-pairFooter {\n  justify-content: space-between;\n  align-items: center;\n  gap: 12px;\n  display: flex;\n}\n\n.DnmcZa_imqb-pairResultState {\n  color: var(--dsw-alias-label-secondary);\n  font: var(--dsw-font-xxs-12);\n  flex: none;\n  align-items: center;\n  gap: 4px;\n  display: inline-flex;\n}\n\n.DnmcZa_imqb-pairFooter {\n  flex-wrap: wrap;\n}\n\n.DnmcZa_imqb-pairCodeCard {\n  border-radius: var(--dsw-radius-lg);\n  background: var(--dsw-alias-bg-layer-2);\n  flex-wrap: wrap;\n  justify-content: space-between;\n  align-items: center;\n  gap: 12px;\n  padding: 12px;\n  display: flex;\n}\n\n.DnmcZa_imqb-pairCodeMain, .DnmcZa_imqb-pairCodeActions {\n  align-items: center;\n  gap: 8px;\n  display: flex;\n}\n\n.DnmcZa_imqb-pairCodeValue {\n  font: var(--dsw-font-l-24);\n  letter-spacing: 4px;\n  font-weight: 500;\n}\n\n.DnmcZa_imqb-pairCodeMeta {\n  font: var(--dsw-font-xxs-12);\n  color: var(--dsw-alias-label-secondary);\n}\n\n@container (width <= 480px) {\n  .DnmcZa_imqb-pairHeader {\n    flex-direction: column;\n    align-items: stretch;\n    gap: 8px;\n  }\n\n  .DnmcZa_imqb-pairToolbar {\n    margin-left: 0;\n  }\n\n  .DnmcZa_imqb-pairMember {\n    grid-template-columns: minmax(0, 1fr);\n    gap: 8px;\n  }\n\n  .DnmcZa_imqb-pairMemberActions, .DnmcZa_imqb-pairMemberEdit {\n    justify-content: flex-end;\n    margin-left: auto;\n  }\n}\n";
		//#endregion
		//#region \0dsh-qqbot-css:D:\qq_bot\src\client\combobox.module.css.js
		const styles = {
			"imqb-combo": "UaereG_imqb-combo",
			"imqb-combo-input": "UaereG_imqb-combo-input",
			"imqb-combo-option": "UaereG_imqb-combo-option",
			"imqb-combo-option--active": "UaereG_imqb-combo-option--active",
			"imqb-combo-option--disabled": "UaereG_imqb-combo-option--disabled",
			"imqb-combo-option-main": "UaereG_imqb-combo-option-main",
			"imqb-combo-empty": "UaereG_imqb-combo-empty",
			"imqb-combo-group": "UaereG_imqb-combo-group",
			"imqb-combo-option-check": "UaereG_imqb-combo-option-check",
			"imqb-combo-option-badge": "UaereG_imqb-combo-option-badge",
			"imqb-combo-option-label": "UaereG_imqb-combo-option-label",
			"imqb-combo-panel": "UaereG_imqb-combo-panel",
			"imqb-combo-option-hint": "UaereG_imqb-combo-option-hint",
			"imqb-combo-notice": "UaereG_imqb-combo-notice"
		};
		styles.__css = ".UaereG_imqb-combo {\n  anchor-name: var(--imqb-combo-anchor-name);\n  min-width: 0;\n  position: relative;\n}\n\n.UaereG_imqb-combo-input {\n  width: 100%;\n}\n\n.UaereG_imqb-combo-input input::placeholder {\n  color: var(--dsw-alias-label-secondary);\n  opacity: 1;\n}\n\n.UaereG_imqb-combo-panel {\n  --imqb-combo-window-top: max(12px, var(--dsh-frame-overlay-top, 12px));\n  position-area: none;\n  position-anchor: var(--imqb-combo-anchor-name);\n  top: calc(anchor(bottom) + 4px);\n  bottom: 12px;\n  left: anchor(left);\n  width: max-content;\n  min-width: min(anchor-size(width), calc(100vw - 24px));\n  position-try-fallbacks: --imqb-combo-above, --imqb-combo-wide-below, --imqb-combo-wide-above, --imqb-combo-window;\n  z-index: 1100;\n  max-width: min(360px, 100vw - 24px);\n  height: fit-content;\n  max-height: calc(100dvh - var(--imqb-combo-window-top) - 12px);\n  box-sizing: border-box;\n  box-shadow: var(--dsw-elevation-prominent);\n  --dsw-elevation-stroke-color: var(--dsw-alias-border-l1);\n  --dsh-scrollbar-thumb: var(--dsw-alias-scrollbar-bg-l2);\n  --dsh-scrollbar-thumb-hover: var(--dsw-alias-scrollbar-hover-l2);\n  border: 0;\n  place-self: start safe start;\n  margin: 0;\n  padding: 4px;\n  position: fixed;\n  right: 12px;\n  overflow-y: auto;\n}\n\n@position-try --imqb-combo-above {\n  top: var(--imqb-combo-window-top);\n  bottom: calc(anchor(top) - 4px);\n  align-self: end;\n}\n\n@position-try --imqb-combo-wide-below {\n  top: calc(anchor(bottom) + 4px);\n  bottom: 12px;\n  left: 12px;\n  right: 12px;\n  align-self: start;\n  justify-self: safe start;\n}\n\n@position-try --imqb-combo-wide-above {\n  top: var(--imqb-combo-window-top);\n  bottom: calc(anchor(top) - 4px);\n  left: 12px;\n  right: 12px;\n  align-self: end;\n  justify-self: safe start;\n}\n\n@position-try --imqb-combo-window {\n  top: var(--imqb-combo-window-top);\n  bottom: 12px;\n  align-self: safe start;\n}\n\n.UaereG_imqb-combo-option {\n  box-sizing: border-box;\n  border-radius: var(--dsw-radius-sm);\n  cursor: pointer;\n  min-height: 32px;\n  font: var(--dsw-font-xs-13);\n  color: var(--dsw-alias-label-primary);\n  align-items: center;\n  gap: 8px;\n  padding: 6px 8px;\n  display: flex;\n}\n\n.UaereG_imqb-combo-option--active {\n  background: var(--dsw-alias-bg-layer-3);\n}\n\n.UaereG_imqb-combo-group {\n  font: var(--dsw-font-xxs-12);\n  color: var(--dsw-alias-label-tertiary);\n  background: var(--dsw-alias-menu-group-header-fill);\n  border-bottom: .5px solid var(--dsw-alias-border-l2);\n  margin: 4px 0 2px;\n  padding: 4px 8px;\n}\n\n.UaereG_imqb-combo-notice {\n  font: var(--dsw-font-xxs-12);\n  color: var(--dsw-alias-state-error-primary);\n  padding: 6px 8px;\n}\n\n.UaereG_imqb-combo-group:first-child {\n  margin-top: 0;\n}\n\n.UaereG_imqb-combo-option--disabled {\n  opacity: .5;\n  cursor: not-allowed;\n}\n\n.UaereG_imqb-combo-option-main {\n  flex: 1;\n  align-items: baseline;\n  gap: 8px;\n  min-width: 0;\n  display: flex;\n}\n\n.UaereG_imqb-combo-option-label {\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  overflow: hidden;\n}\n\n.UaereG_imqb-combo-option-hint {\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  max-width: 50%;\n  font: var(--dsw-font-xxxs-11);\n  font-family: var(--ds-font-family-code);\n  color: var(--dsw-alias-label-tertiary);\n  flex: none;\n  overflow: hidden;\n}\n\n.UaereG_imqb-combo-option-check {\n  color: var(--dsw-alias-label-secondary);\n  flex: none;\n}\n\n.UaereG_imqb-combo-option-badge {\n  font: var(--dsw-font-xxxs-strong-11);\n  color: var(--dsw-alias-state-error-primary);\n  flex: none;\n}\n\n.UaereG_imqb-combo-empty {\n  font: var(--dsw-font-xxs-12);\n  color: var(--dsw-alias-label-tertiary);\n  padding: 8px;\n}\n";
		//#endregion
		//#region src/client/styles.ts
		function scopedClassNames(styles, ...names) {
			return clsx(...names).split(/\s+/).map((name) => styles[name] ?? name).filter(Boolean).join(" ");
		}
		/** Install only the CSS Module used by the mounted plugin surface. */
		function retainStyles(scope, stylesheet) {
			if (typeof document === "undefined" || stylesheet === void 0) return () => void 0;
			const key = `dsh-qqbot-suite-plus/${scope}`;
			const existing = document.querySelector(`style[data-plugin-css="${key}"]`);
			const style = existing ?? document.createElement("style");
			if (style.textContent !== stylesheet) style.textContent = stylesheet;
			if (existing === null) {
				style.dataset.pluginCss = key;
				document.head.appendChild(style);
			}
			style.dataset.users = String(Number(style.dataset.users ?? 0) + 1);
			return () => {
				const remaining = Number(style.dataset.users ?? 1) - 1;
				if (remaining <= 0) style.remove();
				else style.dataset.users = String(remaining);
			};
		}
		const configCss = {
			...styles$2,
			...styles
		};
		const bindClass = (...names) => scopedClassNames(styles$3, ...names);
		const configClass = (...names) => scopedClassNames(configCss, ...names);
		const pairingClass = (...names) => scopedClassNames(styles$1, ...names);
		function installBindPanelStyles() {
			return retainStyles("bind", styles$3.__css);
		}
		function useBindPanelStyles() {
			(0, react.useEffect)(() => retainStyles("bind", styles$3.__css), []);
		}
		function useConfigPanelStyles() {
			(0, react.useEffect)(() => retainStyles("config", [styles$2.__css, styles.__css].filter(Boolean).join("\n")), []);
		}
		function usePairingStyles() {
			(0, react.useEffect)(() => retainStyles("pairing", styles$1.__css), []);
		}
		//#endregion
		//#region src/shared/rpc-protocol.ts
		/**
		* 端内 RPC 协议 —— 宿主 Connection 通道上的共享契约。
		*
		* 浏览器可写面不再注册裸 webServer 路由，而是挂宿主 `/api` 共享通道
		* （ctx.connection.fetch）：来源围栏（Host/Origin trust）与浏览器认证由
		* 宿主在 handler 之前施加，插件只做授权后的业务校验。
		*
		* 通道模型：一个端点 = 一条 connection fetch 路由（POST + 信封协议），
		* 端点内以 method 字段分发。本模块必须保持纯常量（零 node 依赖）：
		* 客户端 bundle 会内联。
		*/
		/** 共享 Fetch 通道（宿主 connection 固定值） */
		const RPC_CHANNEL = "/api";
		/** 凭证生命周期端点（fetch 路由 path = `/api/dsh-qqbot/bind`） */
		const BIND_RPC_ENDPOINT = "dsh-qqbot/bind";
		/** 配置页数据端点（fetch 路由 path = `/api/dsh-qqbot/config`） */
		const CONFIG_RPC_ENDPOINT = "dsh-qqbot/config";
		/** 访问控制端点（fetch 路由 path = `/api/dsh-qqbot/account`） */
		const ACCOUNT_RPC_ENDPOINT = "dsh-qqbot/account";
		/** 绑定端点的方法名（仅凭证生命周期） */
		const BIND_METHODS = {
			state: "bind.state",
			refresh: "bind.refresh",
			manual: "bind.manual",
			unbind: "bind.unbind"
		};
		/** 配置端点的方法名（配置读写 + 配置页候选数据） */
		const CONFIG_METHODS = {
			configGet: "config.get",
			configSet: "config.set",
			commands: "commands.list",
			modelOptions: "model.options",
			modelCatalog: "model.catalog",
			memoryFolderOpen: "memory.folder.open"
		};
		/** 账号端点的方法名（仅访问控制：配对码与名单） */
		const ACCOUNT_METHODS = {
			pairStatus: "pair.status",
			pairIssue: "pair.issue",
			pairEnd: "pair.end",
			pairManual: "pair.manual",
			pairRename: "pair.rename",
			pairRevoke: "pair.revoke"
		};
		/** 错误码（客户端按 code 区分冲突/重载/传输失败等语义） */
		const RPC_ERROR_CODES = {
			/** 配置保存与他人写入冲突（旧 HTTP 409） */
			configConflict: "config/conflict",
			/** 配置草稿所属账号已变化，禁止跨账号写入。 */
			accountChanged: "config/account-changed",
			/** 插件正在重载，动作未生效（旧 HTTP 503） */
			pluginReloading: "plugin/reloading",
			/** 传输层 404：端点未注册（插件未启用/已卸载） */
			routeMissing: "transport/404",
			/** 未知方法名（客户端 bug，非用户可见状态） */
			unknownMethod: "qqbot/unknown-method"
		};
		//#endregion
		//#region src/client/rpc.ts
		/**
		* 客户端 RPC 层 —— 经宿主浏览器 Connection 服务调用插件端点。
		*
		* 所有端内数据/动作走宿主 `/api` 共享通道（来源围栏与认证由宿主施加，
		* Desktop 下由壳的 IPC 桥透明转发）：connection.rpc.call 组装
		* client-request 信封 POST 到 `/api/<endpoint>`，本模块负责结果解包、
		* 错误归类（RpcError.code）与传输 404 的 gone 语义（插件未启用）。
		* 超时/取消语义沿用旧 fetchJson：默认 10s，调用方 signal 传播。
		*/
		/** RPC 调用错误：code 区分语义（冲突/重载/传输失败），gone 表示端点未注册 */
		var RpcError = class extends Error {
			code;
			gone;
			constructor(code, message, gone = false) {
				super(message);
				this.code = code;
				this.gone = gone;
			}
		};
		let connection;
		/** apply 时注入宿主连接服务（HMR 重载会以新 handle 重设） */
		function setClientConnection(handle) {
			connection = handle;
		}
		/**
		* 调用一个插件 RPC 方法。
		*
		* @param endpoint - 端点 id（shared/rpc-protocol.ts）
		* @param method - 方法名
		* @param payload - 调用参数
		* @param timeoutMs - 超时（默认 10s）
		* @param signal - 调用方取消信号
		* @throws RpcError code = 结果错误码 / 'transport/404'（端点未注册，gone）/
		*         'transport/timeout' / 'transport/network' / 'client/no-connection'
		*/
		async function rpcCall(endpoint, method, payload = {}, timeoutMs = 1e4, signal) {
			const client = connection;
			if (client === void 0) throw new RpcError("client/no-connection", "宿主连接服务不可用，请刷新页面。");
			const controller = new AbortController();
			let timedOut = false;
			const onCancel = () => {
				controller.abort(signal?.reason);
			};
			if (signal?.aborted) onCancel();
			else signal?.addEventListener("abort", onCancel, { once: true });
			const timer = setTimeout(() => {
				if (controller.signal.aborted) return;
				timedOut = true;
				controller.abort();
			}, timeoutMs);
			try {
				if (controller.signal.aborted) throw new DOMException("请求已取消", "AbortError");
				const result = await client.rpc.call(RPC_CHANNEL, endpoint, {
					method,
					payload
				}, controller.signal);
				if (!result.ok) throw new RpcError(result.error?.code ?? "qqbot/internal", result.error?.message ?? "请求失败");
				return result.value;
			} catch (cause) {
				if (cause instanceof RpcError) throw cause;
				if (controller.signal.aborted) {
					if (timedOut) throw new RpcError("transport/timeout", "请求超时，请重试");
					throw new DOMException("请求已取消", "AbortError");
				}
				const message = cause instanceof Error ? cause.message : String(cause);
				if (message.includes("HTTP 404")) throw new RpcError(RPC_ERROR_CODES.routeMissing, "插件未启用或当前版本不支持端内配置", true);
				throw new RpcError("transport/network", message || "网络不可用");
			} finally {
				clearTimeout(timer);
				signal?.removeEventListener("abort", onCancel);
			}
		}
		//#endregion
		//#region src/client/plugin-version.ts
		const PLUGIN_VERSION = "0.1.3";
		//#endregion
		//#region src/client/store.ts
		/**
		* 绑定状态存储 —— 全插件唯一的绑定轮询器（引用计数）。
		*
		* 旧行为：useBindState 以 hook 形态被复制到每个展示位（设置栏目 / 主面板 /
		* 侧栏），最坏同时跑 2-3 份轮询器，且 HMR 窗口期各表面相位可能互相矛盾。
		* 现在：轮询器是模块级单例，首个订阅者启动、最后一个退订停止并清空缓存；
		* 全部表面经同一快照渲染，重挂载从加载态重新读取，不复用旧账号或二维码。
		*
		* 状态机语义自 useBindState 原样平移（404 双语义 / sawRoute / recheck
		* 快速收敛窗口 / 相位节拍），修改须对照 store.test.ts 的行为锚点。
		* 本模块不依赖 react：组件经 useSyncExternalStore 订阅（见 bind-page.ts）。
		*/
		/** 活跃轮询间隔（毫秒） / 失败退避 / saving 快轮询 / bound 稳定态降频 */
		const ACTIVE_POLL_MS = 2e3;
		const RETRY_POLL_MS = 3e3;
		const SAVING_POLL_MS = 500;
		const BOUND_POLL_MS = 1e4;
		/** recheck 后的快速收敛窗口：解绑等动作改变的是服务端状态（经 HMR
		* 异步生效），窗口期内强制快轮询直到相位真正变化 */
		const URGENT_WINDOW_MS = 15e3;
		const listeners = /* @__PURE__ */ new Set();
		let snapshot = {
			state: null,
			gone: false,
			error: null
		};
		let running = false;
		let restartAfterFlight = false;
		let sawRoute = false;
		let urgentUntil = 0;
		let generation = 0;
		let timer;
		/** 在途请求的取消器：最后退订 / recheck 废弃请求时 abort，请求落地后清空 */
		let controller;
		/** 语义相等（wire 各相位字段少，直接逐字段；相等时保留旧引用以稳定快照） */
		function sameWire(a, b) {
			if (a === b) return true;
			if (a === null || b === null) return false;
			if (a.phase !== b.phase) return false;
			switch (a.phase) {
				case "waiting": {
					const other = b;
					return a.url === other.url && a.qrSvg === other.qrSvg && a.issuedAt === other.issuedAt;
				}
				case "failed": {
					const other = b;
					return a.reason === other.reason;
				}
				case "bound": {
					const other = b;
					return a.appId === other.appId && JSON.stringify(a.connection) === JSON.stringify(other.connection);
				}
				default: return true;
			}
		}
		function publish(next, gone, error) {
			const state = sameWire(snapshot.state, next) ? snapshot.state : next;
			if (state === snapshot.state && gone === snapshot.gone && error === snapshot.error) return;
			snapshot = {
				state,
				gone,
				error
			};
			for (const listener of listeners) listener();
		}
		function intervalFor(state) {
			let base = ACTIVE_POLL_MS;
			if (state?.phase === "saving") base = SAVING_POLL_MS;
			if (state?.phase === "bound") {
				const connectionState = state.connection?.state;
				if (connectionState === void 0 || connectionState === "connected") base = BOUND_POLL_MS;
			}
			return Date.now() < urgentUntil ? Math.min(base, ACTIVE_POLL_MS) : base;
		}
		function schedule(ms) {
			if (timer !== void 0) clearTimeout(timer);
			timer = setTimeout(() => {
				tick();
			}, ms);
		}
		function pageVisible() {
			return typeof document === "undefined" || !document.hidden;
		}
		async function tick() {
			if (running || listeners.size === 0) return;
			running = true;
			const myGeneration = generation;
			const alive = () => myGeneration === generation && listeners.size > 0;
			try {
				if (!pageVisible()) {
					schedule(Math.max(intervalFor(snapshot.state), ACTIVE_POLL_MS));
					return;
				}
				const request = new AbortController();
				controller = request;
				const body = await rpcCall(BIND_RPC_ENDPOINT, BIND_METHODS.state, {}, 1e4, request.signal);
				if (!alive()) return;
				sawRoute = true;
				publish(body, false, null);
				schedule(intervalFor(body));
				return;
			} catch (cause) {
				if (alive()) {
					const message = cause instanceof Error ? cause.message : "无法获取绑定状态";
					const routeMissing = cause instanceof RpcError && cause.gone;
					publish(snapshot.state, snapshot.gone || !sawRoute && routeMissing, message);
				}
			} finally {
				controller = void 0;
				running = false;
				if (restartAfterFlight && listeners.size > 0) {
					restartAfterFlight = false;
					tick();
					return;
				}
			}
			if (alive()) schedule(RETRY_POLL_MS);
		}
		function startPoller() {
			sawRoute = false;
			urgentUntil = 0;
			restartAfterFlight = false;
			if (running) {
				restartAfterFlight = true;
				return;
			}
			tick();
		}
		function stopPoller() {
			generation += 1;
			if (timer !== void 0) {
				clearTimeout(timer);
				timer = void 0;
			}
			controller?.abort();
			restartAfterFlight = false;
			sawRoute = false;
			urgentUntil = 0;
			publish(null, false, null);
		}
		/** 订阅绑定状态：首个订阅启动轮询器，最后一个退订停止。 */
		function subscribeBindStore(listener) {
			listeners.add(listener);
			if (listeners.size === 1) startPoller();
			return () => {
				listeners.delete(listener);
				if (listeners.size === 0) stopPoller();
			};
		}
		/** 当前快照（引用稳定，直到下一次 publish）。 */
		function getBindSnapshot() {
			return snapshot;
		}
		/**
		* 立即重置轮询节拍：废弃当前计时器，在飞请求作废，进入快速收敛窗口。
		* 解绑/保存凭据等动作后调用，让新相位尽快可见。
		*/
		function recheckBindState() {
			if (listeners.size === 0) return;
			generation += 1;
			urgentUntil = Date.now() + URGENT_WINDOW_MS;
			publish(snapshot.state, false, null);
			if (running) {
				controller?.abort();
				restartAfterFlight = true;
				return;
			}
			if (timer !== void 0) {
				clearTimeout(timer);
				timer = void 0;
			}
			tick();
		}
		//#endregion
		//#region src/client/bind-page.ts
		/**
		* 端内绑定面板 — 扫码 / 手动填写 / 已绑定编辑
		*
		* 宿主插件注册 /qqbot/im-qqbot/bind 路由（待绑定与已绑定 fiber 均常驻）：
		* - 未绑定：waiting（二维码）/ starting / saving / failed 相位 + manual 提交
		* - 已绑定：bound 相位（回显脱敏 appId，secret 不回传）+ manual 更换 + 解绑
		* 扫码成功或手动保存均写入 profile patch 并经 HMR 重载生效。
		*
		* 状态来自共享 store（store.ts，全插件单一轮询器）；样式为引用计数注入的
		* imqb-* 类（styles.ts）。同一组件复用于全部展示位（侧栏绑定页 / 设置页 /
		* 主面板）。运行时仅依赖 react（dsh 客户端平台种子表提供）；宿主通信走
		* 同源 fetch，Desktop 下由壳的 IPC 桥自动附加 Host 认证转发。
		*/
		/**
		* 绑定状态订阅：全部展示位共享 store 的单一轮询器（引用计数，首个订阅
		* 启动、最后一个退订停止）。404 双语义 / recheck 快速收敛窗口等行为契约
		* 见 store.ts 与 store.test.ts。
		*/
		function useBindState() {
			return (0, react.useSyncExternalStore)(subscribeBindStore, getBindSnapshot);
		}
		/** 手动提交凭据（填写 / 更换共用） */
		async function submitManualCredentials(appId, appSecret) {
			try {
				const body = await rpcCall(BIND_RPC_ENDPOINT, BIND_METHODS.manual, {
					appId,
					appSecret
				});
				return body.ok ? {
					ok: true,
					message: body.message
				} : {
					ok: false,
					error: body.error ?? "保存失败，请重试"
				};
			} catch (err) {
				return {
					ok: false,
					error: err instanceof Error ? err.message : String(err)
				};
			}
		}
		/**
		* 手动凭据表单（填写 / 更换共用）。
		*
		* appSecret 永不回显（占位符提示），提交成功后展示保存结果；
		* 宿主写入 profile patch 并经 HMR 重载，状态轮询随后收敛为 bound。
		*/
		function ManualForm({ initialAppId, recheck, onCancel }) {
			const formId = (0, react.useId)();
			const [appId, setAppId] = (0, react.useState)(initialAppId ?? "");
			const [appSecret, setAppSecret] = (0, react.useState)("");
			const [busy, setBusy] = (0, react.useState)(false);
			const [result, setResult] = (0, react.useState)(null);
			const submit = (0, react.useCallback)((event) => {
				event.preventDefault();
				if (busy) return;
				const trimmedId = appId.trim();
				const trimmedSecret = appSecret.trim();
				if (trimmedId.length === 0 || trimmedSecret.length === 0) {
					setResult({
						ok: false,
						error: "请填写 AppID 和 AppSecret。"
					});
					return;
				}
				setBusy(true);
				setResult(null);
				submitManualCredentials(trimmedId, trimmedSecret).then((outcome) => {
					setResult(outcome);
					if (outcome.ok) {
						setAppSecret("");
						recheck();
					}
					setBusy(false);
				});
			}, [
				appId,
				appSecret,
				busy,
				recheck
			]);
			const saveButton = (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Button, {
				key: "save",
				variant: "primary",
				size: "sm",
				type: "submit",
				form: formId,
				disabled: busy || !appId.trim() || !appSecret.trim()
			}, busy ? "正在保存…" : onCancel ? "保存凭据" : "保存");
			const content = result !== null && result.ok ? (0, react.createElement)("div", {
				className: bindClass("imqb-status"),
				role: "status"
			}, (0, react.createElement)("div", { className: bindClass("imqb-status-row") }, (0, react.createElement)("div", { className: bindClass("imqb-status-icon") }, "✅"), (0, react.createElement)("div", { className: bindClass("imqb-status-meta") }, (0, react.createElement)("p", { className: bindClass("imqb-status-title") }, result.message ?? "凭据已保存"), (0, react.createElement)("p", { className: bindClass("imqb-status-sub") }, "插件将自动重载，连接结果可在左侧 QQ 导航底部查看")), (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Button, {
				type: "button",
				variant: "ghost",
				size: "sm",
				onClick: recheck
			}, "刷新状态"))) : (0, react.createElement)("form", {
				id: formId,
				className: bindClass("imqb-form", onCancel && "imqb-form--credentials"),
				onSubmit: submit,
				"aria-busy": busy
			}, (0, react.createElement)("label", { className: bindClass("imqb-field") }, "AppID", (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Input, {
				value: appId,
				placeholder: "QQ 机器人 AppID",
				disabled: busy,
				onChange: (event) => {
					setAppId(event.currentTarget.value);
				},
				autoComplete: "off",
				spellCheck: false,
				required: true
			})), (0, react.createElement)("label", { className: bindClass("imqb-field") }, "AppSecret", (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Input, {
				type: "password",
				value: appSecret,
				disabled: busy,
				placeholder: initialAppId === void 0 ? "QQ 机器人 AppSecret" : "输入新的 AppSecret",
				onChange: (event) => {
					setAppSecret(event.currentTarget.value);
				},
				autoComplete: "new-password",
				required: true,
				...onCancel ? { "data-modal-autofocus": true } : {}
			})), result !== null && !result.ok ? (0, react.createElement)("p", {
				className: bindClass("imqb-error"),
				role: "alert"
			}, result.error) : null, onCancel ? null : saveButton);
			if (!onCancel) return content;
			return (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Modal, {
				open: true,
				title: "更换凭据",
				closeLabel: "关闭更换凭据",
				className: bindClass("imqb-credentialsModal"),
				description: "填写 QQ 机器人凭据，保存后将重新连接。已有 AppSecret 不会回显。",
				onClose: () => {
					if (!busy) onCancel();
				},
				children: content,
				footer: result?.ok ? (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Button, {
					type: "button",
					variant: "primary",
					size: "sm",
					onClick: onCancel
				}, "完成") : [(0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Button, {
					key: "cancel",
					type: "button",
					variant: "outline",
					size: "sm",
					disabled: busy,
					onClick: onCancel
				}, "取消"), saveButton]
			});
		}
		/** QQ 机器人 logo 路径（assets/icons/qqbot_logo.svg，内嵌以保持 bundle 自包含） */
		const QQ_BOT_LOGO_PATH = "M19.3862 15.5001C19.3861 11.4203 16.0789 8.11296 11.999 8.11292C7.91915 8.11292 4.61203 11.4203 4.61182 15.5001V17.0001C4.61182 18.5949 5.90429 19.8873 7.49902 19.8873H16.499C18.0937 19.8873 19.3862 18.5949 19.3862 17.0001V15.5001ZM10.6118 14.0001C10.6118 14.6145 10.1129 15.1134 9.49853 15.1134C8.8843 15.1132 8.38672 14.6144 8.38672 14.0001V12.0006C8.38672 11.3863 8.8843 10.8875 9.49853 10.8873C10.1129 10.8873 10.6118 11.3862 10.6118 12.0006V14.0001ZM15.6113 14.0001C15.6113 14.6143 15.1136 15.1131 14.4995 15.1134C13.8851 15.1134 13.3862 14.6145 13.3862 14.0001V12.0006C13.3862 11.3862 13.8851 10.8873 14.4995 10.8873C15.1136 10.8876 15.6113 11.3864 15.6113 12.0006V14.0001ZM14.2607 3.04895C14.2607 3.89351 13.7957 4.62474 13.1108 5.0133V5.95374C17.8958 6.50514 21.6112 10.5676 21.6113 15.5001V17.0001C21.6113 19.8237 19.3225 22.1124 16.499 22.1124H7.49902C4.67546 22.1124 2.38672 19.8237 2.38672 17.0001V15.5001C2.38691 10.568 6.10139 6.50571 10.8857 5.95374V5.01185C10.2017 4.62305 9.73583 3.89286 9.73583 3.04895C9.73609 1.79961 10.7496 0.787231 11.999 0.787231C13.2484 0.787297 14.2605 1.79966 14.2607 3.04895Z";
		/** QQ 机器人图标（logo 矢量渲染，透明底，随 size 缩放） */
		function QqBotIcon({ size = 28 }) {
			return (0, react.createElement)("svg", {
				width: size,
				height: size,
				viewBox: "0 0 24 24",
				fill: "none",
				"aria-hidden": true,
				className: bindClass("imqb-qqicon")
			}, (0, react.createElement)("path", {
				d: QQ_BOT_LOGO_PATH,
				fill: "currentColor"
			}));
		}
		/** QQ 机器人官方 FAQ（账号卡片「常见问题」入口的跳转目标） */
		const FAQ_URL = "https://bot.q.qq.com/wiki/bot_FAQ/";
		/** 项目 issue 列表（账号卡片「意见反馈」入口的跳转目标） */
		const ISSUES_URL = "https://github.com/tencent-connect/dsh-qqbot/issues";
		/** 账号卡片首行元信息：版本、FAQ 与反馈入口。 */
		function accountMetaRow() {
			return (0, react.createElement)("p", { className: bindClass("imqb-version-row") }, (0, react.createElement)("span", {
				title: `插件版本 ${PLUGIN_VERSION}`,
				"aria-label": `插件版本 ${PLUGIN_VERSION}`
			}, `v${PLUGIN_VERSION}`), (0, react.createElement)("a", {
				href: FAQ_URL,
				target: "_blank",
				rel: "noreferrer noopener",
				className: bindClass("imqb-link"),
				title: "在新窗口打开常见问题"
			}, "常见问题"), (0, react.createElement)("a", {
				href: ISSUES_URL,
				target: "_blank",
				rel: "noreferrer noopener",
				className: bindClass("imqb-link"),
				title: "在新窗口打开意见反馈（GitHub Issue）"
			}, "意见反馈"));
		}
		/** 已绑定视图：回显 appId + 更换凭据 / 解绑入口 */
		function ConnectionStatusRow({ connection, readError }) {
			if (connection === void 0) return (0, react.createElement)("div", {
				className: bindClass("imqb-connection"),
				role: "status",
				"aria-live": "polite"
			}, (0, react.createElement)("p", { className: bindClass("imqb-connection-detail") }, readError === null ? "当前运行时未提供连接详情" : "连接状态暂不可用，无法获取最新状态"));
			const stateLabel = connection.state === "connected" ? "已连接" : connection.state === "resuming" ? "正在恢复连接" : connection.state === "disconnected" ? "连接已断开" : "正在连接";
			const stateClass = readError !== null ? "imqb-connection--pending" : connection.state === "connected" ? "imqb-connection--online" : connection.state === "disconnected" ? "imqb-connection--offline" : "imqb-connection--pending";
			const timestamp = (value) => Number.isFinite(value) ? new Date(value).toLocaleString("zh-CN", {
				dateStyle: "short",
				timeStyle: "medium"
			}) : "时间未知";
			return (0, react.createElement)("div", {
				className: bindClass("imqb-connection"),
				role: "status",
				"aria-live": "polite"
			}, (0, react.createElement)("div", { className: bindClass("imqb-connection-state", stateClass) }, (0, react.createElement)("span", {
				className: bindClass("imqb-connection-indicator"),
				"aria-hidden": true
			}), (0, react.createElement)("span", null, readError === null ? stateLabel : `上次读取：${stateLabel}`), connection.ping === void 0 ? null : (0, react.createElement)("span", { className: bindClass("imqb-connection-ping") }, `${readError === null ? "Ping" : "上次 Ping"} ${Math.round(connection.ping)} ms`)), (0, react.createElement)("p", { className: bindClass("imqb-connection-detail") }, `状态自 ${timestamp(connection.since)} 起`), readError !== null ? (0, react.createElement)("p", { className: bindClass("imqb-connection-detail") }, "无法获取最新连接状态，以上为上次读取结果") : null, connection.lastHeartbeatAt === void 0 ? null : (0, react.createElement)("p", { className: bindClass("imqb-connection-detail") }, `${readError === null ? "最后心跳" : "上次心跳"}：${timestamp(connection.lastHeartbeatAt)}`), connection.lastIssue === void 0 ? null : (0, react.createElement)("p", { className: bindClass("imqb-connection-detail") }, `${connection.state === "connected" ? "上次断连" : "最近连接问题"}（${timestamp(connection.lastIssue.at)}）：${connection.lastIssue.reason}`), connection.action === "rebind" ? (0, react.createElement)("p", { className: bindClass("imqb-connection-action") }, "凭据验证失败，请更换 AppID 或 AppSecret 后重新连接。") : null);
		}
		function BoundView({ appId, connection, readError, recheck }) {
			const [editing, setEditing] = (0, react.useState)(false);
			const [confirmUnbind, setConfirmUnbind] = (0, react.useState)(false);
			const [unbindResult, setUnbindResult] = (0, react.useState)(null);
			const [busy, setBusy] = (0, react.useState)(false);
			const unbind = (0, react.useCallback)(() => {
				if (busy) return;
				setConfirmUnbind(false);
				setBusy(true);
				setUnbindResult(null);
				rpcCall(BIND_RPC_ENDPOINT, BIND_METHODS.unbind).then((body) => {
					if (body.ok === true) {
						setUnbindResult({
							ok: true,
							message: body.message ?? "已解绑，插件将重载并重新进入绑定流程"
						});
						recheck();
						return;
					}
					setUnbindResult({
						ok: false,
						message: body.error ?? "解绑失败，请重试"
					});
				}).catch((err) => {
					setUnbindResult({
						ok: false,
						message: err instanceof Error ? err.message : String(err)
					});
				}).finally(() => {
					setBusy(false);
				});
			}, [recheck, busy]);
			if (unbindResult?.ok === true) return (0, react.createElement)("div", { className: bindClass("imqb-status") }, (0, react.createElement)("div", { className: bindClass("imqb-status-row") }, (0, react.createElement)("div", { className: bindClass("imqb-status-icon") }, "👋"), (0, react.createElement)("div", { className: bindClass("imqb-status-meta") }, (0, react.createElement)("p", { className: bindClass("imqb-status-title") }, unbindResult.message)), (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Button, {
				type: "button",
				variant: "ghost",
				size: "sm",
				onClick: recheck
			}, "刷新状态")));
			return (0, react.createElement)("div", { className: bindClass("imqb-status") }, (0, react.createElement)("div", { className: bindClass("imqb-account") }, accountMetaRow(), (0, react.createElement)("div", { className: bindClass("imqb-status-row") }, (0, react.createElement)(QqBotIcon, { size: 28 }), (0, react.createElement)("div", { className: bindClass("imqb-status-meta") }, (0, react.createElement)("p", { className: bindClass("imqb-status-title") }, "凭据已保存"), (0, react.createElement)("p", { className: bindClass("imqb-status-sub imqb-mono") }, `AppID ${appId}`))), (0, react.createElement)("div", { className: bindClass("imqb-status-actions") }, (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Button, {
				type: "button",
				variant: "outline",
				size: "sm",
				disabled: busy,
				onClick: () => {
					setEditing(true);
				}
			}, "更换凭据"), (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Button, {
				type: "button",
				variant: "outline",
				size: "sm",
				className: bindClass("imqb-danger"),
				disabled: busy,
				onClick: () => setConfirmUnbind(true)
			}, busy ? "正在解绑…" : "解绑"))), (0, react.createElement)(ConnectionStatusRow, {
				connection,
				readError
			}), unbindResult !== null && !unbindResult.ok ? (0, react.createElement)("p", {
				className: bindClass("imqb-error"),
				role: "alert"
			}, unbindResult.message) : null, editing ? (0, react.createElement)(ManualForm, {
				initialAppId: appId,
				recheck,
				onCancel: () => setEditing(false)
			}) : null, (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Modal, {
				open: confirmUnbind,
				onClose: () => setConfirmUnbind(false),
				title: "解绑 QQ 机器人",
				closeLabel: "关闭",
				description: "清除本机保存的 QQ 凭据并重载连接，随后进入扫码绑定。会话历史保留；此操作不会移出 QQ 群或删除平台侧关系。",
				footer: (0, react.createElement)("div", { className: bindClass("imqb-row") }, (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Button, {
					variant: "ghost",
					size: "sm",
					onClick: () => setConfirmUnbind(false)
				}, "取消"), (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Button, {
					variant: "primary",
					size: "sm",
					disabled: busy,
					onClick: unbind
				}, "确认解绑"))
			}));
		}
		/** 未绑定视图：扫码 / 手动填写切换 */
		function UnboundView({ state, recheck }) {
			const [mode, setMode] = (0, react.useState)("qr");
			const [busy, setBusy] = (0, react.useState)(false);
			const [error, setError] = (0, react.useState)(null);
			const refresh = (0, react.useCallback)(() => {
				if (busy) return;
				setBusy(true);
				setError(null);
				rpcCall(BIND_RPC_ENDPOINT, BIND_METHODS.refresh).then(() => {
					recheck();
				}).catch((cause) => {
					setError(cause instanceof Error ? cause.message : "刷新失败，请重试");
				}).finally(() => {
					setBusy(false);
				});
			}, [busy, recheck]);
			if (mode === "manual") return (0, react.createElement)("div", { className: bindClass("imqb-panel") }, (0, react.createElement)("p", { className: bindClass("imqb-title") }, "手动填写凭据"), (0, react.createElement)(ManualForm, { recheck }), (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Button, {
				variant: "ghost",
				size: "sm",
				onClick: () => {
					setMode("qr");
				}
			}, "改用扫码绑定"));
			return (0, react.createElement)("div", { className: bindClass("imqb-panel") }, state.qrSvg === void 0 ? null : (0, react.createElement)("img", {
				src: state.qrSvg,
				alt: "QQ 扫码二维码",
				width: 220,
				height: 220,
				className: bindClass("imqb-qr")
			}), (0, react.createElement)("p", { className: bindClass("imqb-title") }, "扫码绑定 QQ 机器人"), (0, react.createElement)("p", { className: bindClass("imqb-hint") }, "使用手机 QQ 扫描二维码完成绑定"), (0, react.createElement)("a", {
				href: state.url,
				target: "_blank",
				rel: "noreferrer noopener",
				className: bindClass("imqb-link")
			}, "二维码显示异常？在浏览器中打开"), (0, react.createElement)("div", { className: bindClass("imqb-row") }, (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Button, {
				variant: "outline",
				size: "sm",
				disabled: busy,
				onClick: refresh
			}, busy ? "正在刷新…" : "刷新二维码"), (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Button, {
				variant: "outline",
				size: "sm",
				onClick: () => {
					setMode("manual");
				}
			}, "手动填写")), error ? (0, react.createElement)("p", {
				className: bindClass("imqb-error"),
				role: "alert"
			}, error) : null);
		}
		function FailedView({ reason, recheck }) {
			const [busy, setBusy] = (0, react.useState)(false);
			const [error, setError] = (0, react.useState)(null);
			const retry = () => {
				if (busy) return;
				setBusy(true);
				setError(null);
				rpcCall(BIND_RPC_ENDPOINT, BIND_METHODS.refresh).then(() => {
					recheck();
				}).catch((cause) => {
					setError(cause instanceof Error ? cause.message : "刷新失败，请重试");
				}).finally(() => {
					setBusy(false);
				});
			};
			return (0, react.createElement)("div", { className: bindClass("imqb-panel") }, (0, react.createElement)("p", { className: bindClass("imqb-title") }, "绑定失败"), (0, react.createElement)("p", { className: bindClass("imqb-hint") }, reason), (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Button, {
				type: "button",
				variant: "primary",
				size: "sm",
				disabled: busy,
				onClick: retry
			}, busy ? "正在刷新…" : "重新获取二维码"), error ? (0, react.createElement)("p", {
				className: bindClass("imqb-error"),
				role: "alert"
			}, error) : null);
		}
		/** 依据宿主相位渲染面板主体（状态来自共享 store，全插件单一轮询器） */
		function BindPanelBody() {
			useBindPanelStyles();
			const { state, gone, error } = useBindState();
			const recheck = recheckBindState;
			const [lastQr, setLastQr] = (0, react.useState)(null);
			(0, react.useEffect)(() => {
				if (state === null) return;
				if (state.phase === "waiting") {
					if (state.qrSvg !== void 0) setLastQr(state.qrSvg);
				} else if (state.phase === "bound") setLastQr(null);
			}, [state]);
			if (gone) return (0, react.createElement)("div", { className: bindClass("imqb-panel") }, (0, react.createElement)("div", { className: bindClass("imqb-icon") }, "❔"), (0, react.createElement)("p", { className: bindClass("imqb-hint") }, "插件未启用，或当前版本不支持端内配置"), (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Button, {
				variant: "outline",
				size: "sm",
				onClick: recheck
			}, "重新读取绑定状态"));
			if (state === null || state.phase === "starting") return (0, react.createElement)("div", { className: bindClass("imqb-panel") }, (0, react.createElement)("p", {
				className: bindClass(error ? "imqb-error" : "imqb-hint"),
				role: "status"
			}, error ?? "正在获取绑定状态…"), error ? (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Button, {
				variant: "outline",
				size: "sm",
				onClick: recheck
			}, "重试读取绑定状态") : null);
			if (state.phase === "saving") {
				if (lastQr !== null) return (0, react.createElement)("div", { className: bindClass("imqb-panel") }, (0, react.createElement)("div", { className: bindClass("imqb-scanned") }, (0, react.createElement)("img", {
					src: lastQr,
					alt: "QQ 扫码二维码",
					width: 220,
					height: 220,
					className: bindClass("imqb-scanned-qr")
				}), (0, react.createElement)("div", { className: bindClass("imqb-scanned-veil") }, (0, react.createElement)("p", { className: bindClass("imqb-scanned-title") }, "✅ 扫码成功"), (0, react.createElement)("p", { className: bindClass("imqb-scanned-sub") }, "正在保存凭据…"))));
				return (0, react.createElement)("div", { className: bindClass("imqb-status") }, (0, react.createElement)("div", { className: bindClass("imqb-status-row") }, (0, react.createElement)("div", { className: bindClass("imqb-status-icon") }, "🎉"), (0, react.createElement)("div", { className: bindClass("imqb-status-meta") }, (0, react.createElement)("p", { className: bindClass("imqb-status-title") }, "扫码成功"), (0, react.createElement)("p", { className: bindClass("imqb-status-sub") }, "凭据已保存，正在重新加载连接"))));
			}
			if (state.phase === "failed") return (0, react.createElement)(FailedView, {
				reason: state.reason,
				recheck
			});
			if (state.phase === "bound") return (0, react.createElement)(BoundView, {
				key: state.appId,
				appId: state.appId,
				connection: state.connection,
				readError: error,
				recheck
			});
			return (0, react.createElement)(UnboundView, {
				state,
				recheck
			});
		}
		//#endregion
		//#region src/shared/message-handling-mode.ts
		/**
		* 枚举值单一来源：config schema、服务端 configSet 校验、client 草稿校验
		* 共用这一份，新增取值时三处同步生效。
		*/
		const MESSAGE_HANDLING_MODES = ["queue", "interrupt"];
		//#endregion
		//#region src/shared/extra-roots.ts
		function extraRootError(raw, style) {
			if (/[\u0000-\u001f\u007f]/.test(raw)) return "路径不能包含控制字符。";
			const path = raw.trim();
			if (!path) return "请输入目录路径，或删除空目录项。";
			if (path.length > 4096) return "路径长度不能超过 4096 个字符。";
			if (path === "~" || path.startsWith("~/") || style !== "posix" && path.startsWith("~\\")) return null;
			if (style !== "windows" && path.startsWith("/")) return null;
			if (style !== "posix" && (path.startsWith("/") || path.startsWith("\\") || /^[A-Za-z]:[\\/]/.test(path))) return null;
			return "请输入宿主上的绝对路径，或以 ~/ 开头的路径。";
		}
		/** Validate once, preserving invalid legacy strings only while their original occurrence remains. */
		function prepareExtraRoots(roots, previous, style) {
			const existing = [...previous];
			const normalized = [];
			for (const root of roots) {
				if (!root.trim()) {
					const blankIndex = existing.indexOf(root);
					if (blankIndex === -1) return {
						roots: [...roots],
						error: "请输入目录路径，或删除空目录项。"
					};
					existing.splice(blankIndex, 1);
					normalized.push(root);
					continue;
				}
				const error = extraRootError(root, style);
				if (error) {
					const index = existing.indexOf(root);
					if (index === -1) return {
						roots: [...roots],
						error
					};
					existing.splice(index, 1);
					normalized.push(root);
				} else if (root.trim()) normalized.push(root.trim());
			}
			return {
				roots: normalized,
				error: null
			};
		}
		//#endregion
		//#region src/client/config-form-state.ts
		/** Settings that are persisted as one object and must merge field by field on a concurrent refresh. */
		const OBJECT_EDITABLE_KEYS = /* @__PURE__ */ new Set([
			"groupMemory",
			"gate",
			"meme",
			"voice",
			"drawing",
			"greeting",
			"media",
			"vision",
			"sendFile",
			"proactiveDelivery"
		]);
		const EDITABLE_KEYS = [
			"access",
			"requireMention",
			"streaming",
			"showToolResults",
			"debug",
			"provider",
			"model",
			"preset",
			"groupPreset",
			"directProvider",
			"directModel",
			"groupProvider",
			"groupModel",
			"personas",
			"directPersonaId",
			"groupPersonaId",
			"messageHandlingMode",
			"cwd",
			"groupMemory",
			"gate",
			"meme",
			"voice",
			"drawing",
			"greeting",
			"textChunkLimit",
			"sessionIdleTimeout",
			"maxQueue",
			"processingTimeoutMs",
			"askTimeoutMs",
			"historyLimit",
			"media",
			"vision",
			"sendFile",
			"proactiveDelivery"
		];
		const ACCESS_KEYS = [
			"c2cMode",
			"c2cAllow",
			"groupMode",
			"groupAllow",
			"commandMode"
		];
		const DEFAULT_ACCESS = {
			c2cMode: "allowlist",
			c2cAllow: [],
			groupMode: "allowlist",
			groupAllow: [],
			commandMode: "allowlist"
		};
		function equal(a, b) {
			return JSON.stringify(a) === JSON.stringify(b);
		}
		/** Preserve raw textarea lines while editing; normalize only the submitted snapshot. */
		function normalizeConfig(form) {
			const out = { ...form };
			const lines = (items) => items.map((item) => item.trim()).filter(Boolean);
			if (form.cwd !== void 0) out.cwd = form.cwd.trim();
			if (form.groupMemory) out.groupMemory = {
				...form.groupMemory,
				extractionProvider: (form.groupMemory.extractionProvider ?? "").trim(),
				extractionModel: (form.groupMemory.extractionModel ?? "").trim()
			};
			if (form.access) out.access = {
				...form.access,
				c2cAllow: [...new Set(lines(form.access.c2cAllow))],
				groupAllow: [...new Set(lines(form.access.groupAllow))]
			};
			if (form.gate) out.gate = {
				...form.gate,
				botIds: lines(form.gate.botIds),
				files: {
					...form.gate.files,
					adminOpenids: lines(form.gate.files.adminOpenids),
					approvalKeywords: lines(form.gate.files.approvalKeywords)
				}
			};
			if (form.greeting) out.greeting = {
				...form.greeting,
				greetings: lines(form.greeting.greetings)
			};
			if (form.drawing) out.drawing = {
				...form.drawing,
				characterKeywords: lines(form.drawing.characterKeywords)
			};
			if (form.sendFile) out.sendFile = {
				...form.sendFile,
				extraRoots: prepareExtraRoots(form.sendFile.extraRoots, form.sendFile.extraRoots, form.hostPathStyle).roots
			};
			delete out.hostPathStyle;
			return out;
		}
		/** Build the writable difference; account and unrecognized response fields are never submitted. */
		function configPatch(baseline, form) {
			const changed = {};
			for (const key of EDITABLE_KEYS) if (key === "voice" && form.voice !== void 0) {
				const { ttsApiKeyConfigured: _tts, asrApiKeyConfigured: _asr, ...voice } = form.voice;
				const { ttsApiKeyConfigured: _baseTts, asrApiKeyConfigured: _baseAsr, ...baseVoice } = baseline.voice ?? {};
				if (!equal(voice, baseVoice)) Object.assign(changed, { voice });
			} else if (key === "drawing" && form.drawing !== void 0) {
				const { apiKeyConfigured: _apiKey, ...drawing } = form.drawing;
				const { apiKeyConfigured: _baseApiKey, ...baseDrawing } = baseline.drawing ?? {};
				if (!equal(drawing, baseDrawing)) Object.assign(changed, { drawing });
			} else if (!equal(form[key], baseline[key])) Object.assign(changed, { [key]: form[key] });
			return changed;
		}
		function isConfigDirty(baseline, form) {
			return Object.keys(configPatch(baseline, form)).length > 0;
		}
		/**
		* 设置页把「提供方」「模型」合并成一个输入项，值为 `provider/model`。
		* 只有提供方时保留尾部斜杠（`provider/`），便于继续输入模型名。
		*/
		function modelRefOf(form) {
			const provider = form.provider ?? "";
			return provider === "" ? form.model ?? "" : `${provider}/${form.model ?? ""}`;
		}
		/**
		* 拆回宿主配置的两个键。不含斜杠时视为模型 id（提供方继承 DSH 默认），
		* 空值则两者都继承；模型 id 自身可含斜杠（如 openrouter 的 `deepseek/deepseek-chat`）。
		*/
		function parseModelRef(ref) {
			const trimmed = ref.trim();
			const slash = trimmed.indexOf("/");
			return slash > 0 ? {
				provider: trimmed.slice(0, slash),
				model: trimmed.slice(slash + 1)
			} : {
				provider: "",
				model: trimmed
			};
		}
		/** Refresh untouched fields while preserving local edits, including individual access fields. */
		function rebaseConfig(baseline, form, incoming) {
			const rebased = { ...incoming };
			for (const key of EDITABLE_KEYS) if (key !== "access" && !OBJECT_EDITABLE_KEYS.has(key) && !equal(form[key], baseline[key])) Object.assign(rebased, { [key]: form[key] });
			if (form.access !== void 0 && !equal(form.access, baseline.access)) {
				const access = { ...incoming.access ?? DEFAULT_ACCESS };
				for (const key of ACCESS_KEYS) if (!equal(form.access[key], baseline.access?.[key])) Object.assign(access, { [key]: form.access[key] });
				rebased.access = access;
			}
			for (const key of EDITABLE_KEYS) if (OBJECT_EDITABLE_KEYS.has(key)) {
				const currentValue = form[key];
				const oldValue = baseline[key];
				if (currentValue === void 0 || equal(currentValue, oldValue)) continue;
				Object.assign(rebased, { [key]: rebaseObject(oldValue, currentValue, incoming[key]) });
			}
			return rebased;
		}
		function rebaseObject(baseline, form, incoming) {
			if (baseline === null || form === null || incoming === null || typeof baseline !== "object" || typeof form !== "object" || typeof incoming !== "object" || Array.isArray(baseline) || Array.isArray(form) || Array.isArray(incoming)) return form;
			const result = { ...incoming };
			const original = baseline;
			const edited = form;
			for (const [key, value] of Object.entries(edited)) {
				if (equal(value, original[key])) continue;
				result[key] = key in original && key in result ? rebaseObject(original[key], value, result[key]) : value;
			}
			return result;
		}
		/** Pick the supported fields so stored browser drafts cannot retain a future secret response field. */
		function configDraft(baseline, form) {
			const pick = (source) => {
				const value = {};
				if (source.appId !== void 0) value.appId = source.appId;
				if (source.accessRevision !== void 0) value.accessRevision = source.accessRevision;
				for (const key of EDITABLE_KEYS) {
					if (source[key] === void 0) continue;
					if (key !== "voice" && key !== "drawing") Object.assign(value, { [key]: source[key] });
				}
				if (source.hostPathStyle !== void 0) value.hostPathStyle = source.hostPathStyle;
				if (source.voice !== void 0) {
					const { ttsApiKey: _tts, asrApiKey: _asr, ...voice } = source.voice;
					value.voice = voice;
				}
				if (source.drawing !== void 0) {
					const { apiKey: _apiKey, ...drawing } = source.drawing;
					value.drawing = drawing;
				}
				return value;
			};
			return {
				baseline: pick(baseline),
				form: pick(form)
			};
		}
		/** Ignore malformed tab storage instead of rendering unchecked field values. */
		function parseConfigDraft(value) {
			const validConfig = (candidate) => {
				if (candidate === null || typeof candidate !== "object") return false;
				const fields = candidate;
				for (const key of [
					"appId",
					"accessRevision",
					"provider",
					"model",
					"preset",
					"groupPreset",
					"directProvider",
					"directModel",
					"groupProvider",
					"groupModel",
					"directPersonaId",
					"groupPersonaId",
					"cwd"
				]) if (fields[key] !== void 0 && typeof fields[key] !== "string") return false;
				for (const key of [
					"requireMention",
					"streaming",
					"showToolResults",
					"debug"
				]) if (fields[key] !== void 0 && typeof fields[key] !== "boolean") return false;
				if (fields.personas !== void 0) {
					if (!Array.isArray(fields.personas) || fields.personas.length > 50) return false;
					const ids = /* @__PURE__ */ new Set();
					const names = /* @__PURE__ */ new Set();
					for (const persona of fields.personas) {
						if (persona === null || typeof persona !== "object" || Array.isArray(persona)) return false;
						const item = persona;
						if (typeof item.id !== "string" || item.id.length === 0 || item.id.length > 64 || typeof item.name !== "string" || item.name.trim().length === 0 || item.name.length > 80 || typeof item.content !== "string" || item.content.length > 2e4 || ids.has(item.id) || names.has(item.name.trim())) return false;
						ids.add(item.id);
						names.add(item.name.trim());
					}
					for (const key of ["directPersonaId", "groupPersonaId"]) {
						const selectedId = fields[key];
						if (selectedId !== void 0 && (typeof selectedId !== "string" || selectedId !== "" && !ids.has(selectedId))) return false;
					}
				} else if (fields.directPersonaId !== void 0 || fields.groupPersonaId !== void 0) {
					if (fields.directPersonaId !== void 0 && fields.directPersonaId !== "" || fields.groupPersonaId !== void 0 && fields.groupPersonaId !== "") return false;
				}
				for (const key of [
					"groupMemory",
					"gate",
					"meme",
					"voice",
					"drawing",
					"greeting",
					"media",
					"vision",
					"sendFile",
					"proactiveDelivery"
				]) if (fields[key] !== void 0 && (fields[key] === null || typeof fields[key] !== "object" || Array.isArray(fields[key]))) return false;
				if (fields.sendFile !== void 0) {
					const roots = fields.sendFile.extraRoots;
					if (!Array.isArray(roots) || !roots.every((entry) => typeof entry === "string")) return false;
				}
				for (const key of [
					"textChunkLimit",
					"sessionIdleTimeout",
					"maxQueue",
					"processingTimeoutMs",
					"askTimeoutMs",
					"historyLimit"
				]) if (fields[key] !== void 0 && typeof fields[key] !== "number") return false;
				if (fields.messageHandlingMode !== void 0 && !MESSAGE_HANDLING_MODES.includes(String(fields.messageHandlingMode))) return false;
				if (fields.access !== void 0) {
					if (fields.access === null || typeof fields.access !== "object") return false;
					const access = fields.access;
					for (const key of ["c2cMode", "groupMode"]) if (![
						"open",
						"allowlist",
						"disabled"
					].includes(String(access[key]))) return false;
					if (access.commandMode !== void 0 && (typeof access.commandMode !== "string" || ![
						"open",
						"allowlist",
						"disabled"
					].includes(access.commandMode))) return false;
					for (const key of ["c2cAllow", "groupAllow"]) if (!Array.isArray(access[key]) || !access[key].every((entry) => typeof entry === "string")) return false;
				}
				return true;
			};
			if (value === null || typeof value !== "object") return void 0;
			const stored = value;
			return validConfig(stored.baseline) && validConfig(stored.form) ? configDraft(stored.baseline, stored.form) : void 0;
		}
		//#endregion
		//#region src/shared/group-preset.ts
		const GROUP_SAFE_PRESET = "qqbot-suite-group-safe";
		//#endregion
		//#region src/shared/voice-providers.ts
		const builtinVoiceProviders = [
			{
				value: "aliyun-token-plan",
				label: "阿里云 Token Plan"
			},
			{
				value: "volc-plan",
				label: "火山方舟 Agent Plan"
			},
			{
				value: "fish-audio",
				label: "Fish Audio"
			}
		];
		/** Existing installations may still use a retired preset. Show its real name until explicitly switched. */
		function voiceProviderOptions(current) {
			const options = [...builtinVoiceProviders, {
				value: "custom",
				label: "自定义端点"
			}];
			const legacyNames = {
				openai: "OpenAI",
				volcengine: "火山引擎独立语音",
				"gpt-sovits": "GPT-SoVITS"
			};
			if (Object.hasOwn(legacyNames, current)) options.push({
				value: current,
				label: `${legacyNames[current]}（原配置）`,
				disabled: true
			});
			return options;
		}
		/** Defaults applied only when the user selects a new provider. */
		const ttsPresets = {
			"aliyun-token-plan": {
				ttsProtocol: "aliyun-token-plan",
				ttsBaseUrl: "https://token-plan.cn-beijing.maas.aliyuncs.com/api/v1/services/audio/tts/SpeechSynthesizer",
				ttsModel: "qwen-audio-3.0-tts-plus",
				ttsVoice: "longanhuan_v3.6",
				ttsFormat: "mp3"
			},
			"volc-plan": {
				ttsProtocol: "volcengine",
				ttsBaseUrl: "https://openspeech.bytedance.com/api/v3/plan",
				ttsModel: "seed-tts-2.0",
				ttsVoice: "zh_female_vv_uranus_bigtts",
				ttsFormat: "mp3"
			},
			"fish-audio": {
				ttsProtocol: "fish-audio",
				ttsBaseUrl: "https://api.fish.audio/v1",
				ttsModel: "s3-pro",
				ttsVoice: "",
				ttsFormat: "mp3"
			}
		};
		const asrPresets = {
			"aliyun-token-plan": {
				asrBaseUrl: "https://token-plan.cn-beijing.maas.aliyuncs.com/api/v1/services/aigc/multimodal-generation/generation",
				asrModel: "qwen-audio-3.0-asr-flash"
			},
			"volc-plan": {
				asrBaseUrl: "wss://openspeech.bytedance.com/api/v3/plan",
				asrModel: "volc.seedasr.sauc.duration"
			},
			"fish-audio": {
				asrBaseUrl: "https://api.fish.audio/v1",
				asrModel: "transcribe-1"
			}
		};
		function isBuiltinVoiceProvider(value) {
			return Object.hasOwn(ttsPresets, value);
		}
		//#endregion
		//#region src/client/slash-command-list.ts
		/** 命令访问面板中的命令清单，内容来自服务端注册表。 */
		function SlashCommandList({ commands }) {
			const [open, setOpen] = (0, react.useState)(false);
			const toggle = (0, react.useCallback)(() => setOpen((value) => !value), []);
			const visible = commands.filter((command) => command.hidden !== true);
			return (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.DisclosureRow, {
				className: configClass("imqb-cmd-cmdList"),
				icon: (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.IconChevronDownOutlineRegular),
				title: `支持的斜杠命令（${visible.length} 个）`,
				open,
				expandable: true,
				expandOnRowClick: true,
				previewChevron: false,
				onToggle: toggle
			}, (0, react.createElement)("div", { className: configClass("imqb-cmd-cmdContent") }, visible.length === 0 ? (0, react.createElement)("p", { className: configClass("imqb-cmd-hint") }, "暂无可用命令。") : null, ...["agent", "qqbot"].map((category) => {
				const items = visible.filter((command) => command.category === category);
				if (items.length === 0) return null;
				return (0, react.createElement)("div", {
					className: configClass("imqb-cmd-cmdGroup"),
					key: category
				}, (0, react.createElement)("strong", null, category === "agent" ? "通用能力" : "QQ 内置"), ...items.map((command) => (0, react.createElement)("div", {
					className: configClass("imqb-cmd-cmdRow"),
					key: command.name
				}, (0, react.createElement)("code", null, `/${command.name}`), command.aliases.length ? (0, react.createElement)("span", { className: configClass("imqb-cmd-hint") }, `（别名 /${command.aliases.join("、/")}）`) : null, command.scope === "owner" ? (0, react.createElement)("span", { className: configClass("imqb-cmd-hint") }, "仅命令白名单") : null, command.scope === "c2c" ? (0, react.createElement)("span", { className: configClass("imqb-cmd-hint") }, "仅私聊") : null, command.scope === "group" ? (0, react.createElement)("span", { className: configClass("imqb-cmd-hint") }, "仅群聊") : null, command.scope === "disabled" ? (0, react.createElement)("span", { className: configClass("imqb-cmd-hint") }, "已关闭") : null, (0, react.createElement)("span", { className: configClass("imqb-cmd-hint") }, command.description))));
			})));
		}
		//#endregion
		//#region src/client/setting-row.ts
		/** Shared geometry for the settings tabs, matching DSH General settings. */
		function SettingRow({ label, help, htmlFor, children, last = false }) {
			return (0, react.createElement)("div", { className: configClass("imqb-cfg-field", last && "imqb-cfg-field--last") }, (0, react.createElement)("div", { className: configClass("imqb-cfg-caption") }, htmlFor ? (0, react.createElement)("label", {
				className: configClass("imqb-cfg-label"),
				htmlFor
			}, label) : (0, react.createElement)("span", { className: configClass("imqb-cfg-label") }, label), help ? (0, react.createElement)("p", { className: configClass("imqb-cfg-hint") }, help) : null), (0, react.createElement)("div", { className: configClass("imqb-cfg-control") }, children));
		}
		//#endregion
		//#region src/client/combobox-logic.ts
		/** 目录缺省输入模态时能力未知，显式列表（含空列表）按是否包含 image 判定。 */
		function imageInputHint(modalities) {
			if (modalities === void 0) return "图片能力未知";
			return modalities.includes("image") ? "支持图片" : "不支持图片";
		}
		function modelCatalogOptions(providers) {
			const chat = [];
			const vision = [];
			for (const provider of providers) for (const model of provider.models) {
				const value = `${provider.id}/${model.id}`;
				const option = {
					value,
					label: model.name,
					hint: value,
					group: provider.name
				};
				chat.push(option);
				vision.push({
					...option,
					hint: `${value} · ${imageInputHint(model.inputModalities)}`
				});
			}
			return {
				chat,
				vision
			};
		}
		/** 按输入过滤选项：label / value / hint 大小写不敏感包含匹配 */
		function filterComboboxOptions(options, query) {
			const q = query.trim().toLowerCase();
			if (q === "") return [...options];
			return options.filter((option) => `${option.label} ${option.value} ${option.hint ?? ""}`.toLowerCase().includes(q));
		}
		/** 高亮位移（循环、跳过禁用项）；无可选项返回 -1 */
		function moveHighlight(options, current, delta) {
			const enabled = options.flatMap((option, index) => option.disabled === true ? [] : [index]);
			if (enabled.length === 0) return -1;
			if (current < 0) return delta === 1 ? enabled[0] : enabled[enabled.length - 1];
			const position = enabled.indexOf(current);
			return enabled[position < 0 ? 0 : (position + delta + enabled.length) % enabled.length];
		}
		/**
		* 展开时的可见行。
		*
		* `query === null` 表示本次展开用户尚未输入——显示全部选项（含「继承」空项），
		* 高亮定位当前值；只有主动输入后才按输入过滤。避免"选完值再次展开只剩该项"。
		*/
		function comboboxRows(options, inheritLabel, query) {
			const all = inheritLabel === void 0 ? [...options] : [{
				value: "",
				label: inheritLabel
			}, ...options];
			return query === null ? all : filterComboboxOptions(all, query);
		}
		//#endregion
		//#region src/client/combobox-field.ts
		/**
		* 可输入 + 下拉建议的组合框（设置页的模型 / Agent 预设）。
		*
		* 与纯 select 的区别：宿主目录只是建议（catalog membership is advisory），
		* 任意 id 手输合法，因此输入值不受选项限制，下拉只负责快速选择。
		*
		* 交互：点击或输入展开；↑↓ 移动高亮（跳过禁用项、循环）；Enter / Tab 选中
		* 高亮项；Esc 或点击外部关闭；高亮行自动滚入视区。
		*/
		/** 点击面板外部关闭（与宿主浮层一致的指针语义；不依赖宿主内部 hook 的版本） */
		function useDismissOnOutsidePointer(root, menu, open, setOpen) {
			(0, react.useEffect)(() => {
				if (!open) return;
				const onPointerDown = (event) => {
					if (event.target instanceof Node && root.current?.contains(event.target) !== true && menu.current?.contains(event.target) !== true) setOpen(false);
				};
				document.addEventListener("pointerdown", onPointerDown);
				return () => document.removeEventListener("pointerdown", onPointerDown);
			}, [
				menu,
				root,
				open,
				setOpen
			]);
		}
		function ComboboxField({ id, label, value, options, placeholder, inheritLabel, loading = false, disabled = false, help, panelNotice, onChange }) {
			const [open, setOpen] = (0, react.useState)(false);
			const [active, setActive] = (0, react.useState)(-1);
			/** 用户主动移动过高亮：Tab 才在本字段内结算，否则保持原生焦点前进 */
			const [moved, setMoved] = (0, react.useState)(false);
			/** 本次展开的过滤词；null = 尚未输入，显示全部选项（不按已填值过滤） */
			const [query, setQuery] = (0, react.useState)(null);
			const rootRef = (0, react.useRef)(null);
			const listRef = (0, react.useRef)(null);
			useDismissOnOutsidePointer(rootRef, listRef, open, setOpen);
			const rows = (0, react.useMemo)(() => comboboxRows(options, inheritLabel, query), [
				inheritLabel,
				options,
				query
			]);
			(0, react.useEffect)(() => {
				if (!open) {
					setActive(-1);
					setMoved(false);
					setQuery(null);
					return;
				}
				const current = rows.findIndex((row) => row.value === value && row.disabled !== true);
				setActive(current >= 0 ? current : moveHighlight(rows, -1, 1));
			}, [
				open,
				rows,
				value
			]);
			(0, react.useEffect)(() => {
				if (!open || active < 0) return;
				listRef.current?.querySelector("[data-active=\"true\"]")?.scrollIntoView({ block: "nearest" });
			}, [open, active]);
			const select = (0, react.useCallback)((row) => {
				if (row.disabled === true) return;
				onChange(row.value);
				setQuery(null);
				setOpen(false);
			}, [onChange]);
			const onKeyDown = (0, react.useCallback)((event) => {
				switch (event.key) {
					case "ArrowDown":
						event.preventDefault();
						setOpen(true);
						setMoved(true);
						setActive((current) => moveHighlight(rows, current, 1));
						return;
					case "ArrowUp":
						event.preventDefault();
						setOpen(true);
						setMoved(true);
						setActive((current) => moveHighlight(rows, current, -1));
						return;
					case "Enter": {
						const row = rows[active];
						if (open && row !== void 0 && row.disabled !== true) {
							event.preventDefault();
							select(row);
							return;
						}
						if (open) event.preventDefault();
						setOpen(false);
						return;
					}
					case "Tab": {
						const row = rows[active];
						if (open && moved && row !== void 0 && row.disabled !== true) {
							event.preventDefault();
							select(row);
						} else if (open) setOpen(false);
						return;
					}
					case "Escape":
						if (open) {
							event.preventDefault();
							setOpen(false);
						}
						return;
				}
			}, [
				active,
				moved,
				open,
				rows,
				select
			]);
			const listboxId = `${id}-listbox`;
			const anchorName = `--imqb-combo-${id.replace(/[^a-zA-Z0-9_-]/g, "")}`;
			const panel = open && typeof document !== "undefined" ? (0, react_dom.createPortal)((0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.MenuSurface, {
				className: configClass("imqb-combo-panel"),
				id: listboxId,
				role: "listbox",
				"aria-label": `${label}选项`,
				ref: listRef,
				compact: true,
				"data-menu-surface": "",
				"data-menu-material": "translucent",
				style: { "--imqb-combo-anchor-name": anchorName }
			}, panelNotice === void 0 ? null : (0, react.createElement)("div", {
				className: configClass("imqb-combo-notice"),
				role: "status"
			}, panelNotice), loading ? (0, react.createElement)("div", { className: configClass("imqb-combo-empty") }, "加载中…") : rows.length === 0 ? (0, react.createElement)("div", { className: configClass("imqb-combo-empty") }, "无可选项，可直接输入") : rows.map((row, index) => (0, react.createElement)(react.Fragment, { key: row.value === "" ? "\0inherit" : row.value }, row.group !== void 0 && row.group !== "" && row.group !== rows[index - 1]?.group ? (0, react.createElement)("div", {
				id: `${id}-group-${index}`,
				className: configClass("imqb-combo-group"),
				role: "presentation"
			}, row.group) : null, (0, react.createElement)("div", {
				id: `${id}-opt-${index}`,
				role: "option",
				"aria-selected": index === active,
				"aria-disabled": row.disabled === true,
				"data-active": index === active ? "true" : void 0,
				className: configClass("imqb-combo-option", index === active && "imqb-combo-option--active", row.disabled === true && "imqb-combo-option--disabled"),
				onMouseEnter: () => {
					if (row.disabled === true) return;
					setMoved(true);
					setActive(index);
				},
				onMouseDown: (event) => event.preventDefault(),
				onClick: () => select(row)
			}, (0, react.createElement)("span", { className: configClass("imqb-combo-option-main") }, (0, react.createElement)("span", { className: configClass("imqb-combo-option-label") }, row.label), row.hint !== void 0 && row.hint !== "" && row.hint !== row.label ? (0, react.createElement)("span", { className: configClass("imqb-combo-option-hint") }, row.hint) : null), row.disabled === true ? (0, react.createElement)("span", { className: configClass("imqb-combo-option-badge") }, row.disabledReason ?? "不可用") : row.value === value ? (0, react.createElement)("span", {
				className: configClass("imqb-combo-option-check"),
				"aria-hidden": "true"
			}, "✓") : null)))), document.body) : null;
			return (0, react.createElement)(SettingRow, {
				label,
				help,
				htmlFor: id
			}, (0, react.createElement)("div", {
				className: configClass("imqb-combo"),
				ref: rootRef,
				style: { "--imqb-combo-anchor-name": anchorName }
			}, (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Input, {
				id,
				value,
				placeholder,
				disabled,
				className: configClass("imqb-combo-input"),
				autoComplete: "off",
				role: "combobox",
				"aria-expanded": open,
				"aria-controls": listboxId,
				"aria-autocomplete": "list",
				"aria-activedescendant": open && !loading && active >= 0 ? `${id}-opt-${active}` : void 0,
				onClick: () => setOpen(true),
				onFocus: () => setOpen(true),
				onChange: (event) => {
					onChange(event.target.value);
					setQuery(event.target.value);
					setOpen(true);
				},
				onKeyDown
			}), panel));
		}
		//#endregion
		//#region src/shared/pairing-protocol.ts
		const PAIR_PURPOSE_LABEL = {
			owner: "斜杠命令白名单",
			"allow-c2c": "私聊白名单",
			"allow-group": "群白名单"
		};
		function formatWhitelistEntry(openid, nickname) {
			const name = nickname.trim();
			if (!name) return openid;
			return openid + ":" + (/[,，;；"\r\n]/.test(name) ? JSON.stringify(name) : name);
		}
		//#endregion
		//#region src/client/whitelist-export.ts
		function whitelistEntries(members) {
			const entries = /* @__PURE__ */ new Map();
			for (const { openid, nickname } of members) {
				if (entries.has(openid)) continue;
				entries.set(openid, formatWhitelistEntry(openid, nickname));
			}
			return [...entries.values()].join("\n");
		}
		/** Quote CSV fields and neutralize spreadsheet formulas in editable display names. */
		function whitelistCsv(members, purpose) {
			const field = (value) => {
				return `"${(/^[\s]*[=+@-]|^[\t\r\n]/.test(value) ? `'${value}` : value).replace(/"/g, "\"\"")}"`;
			};
			return "﻿" + [[
				"昵称",
				"OpenID",
				"名单类型"
			], ...members.map((member) => [
				member.nickname,
				member.openid,
				PAIR_PURPOSE_LABEL[purpose]
			])].map((row) => row.map(field).join(",")).join("\r\n") + "\r\n";
		}
		function downloadWhitelist(members, purpose) {
			const url = URL.createObjectURL(new Blob([whitelistCsv(members, purpose)], { type: "text/csv;charset=utf-8" }));
			const anchor = document.createElement("a");
			anchor.href = url;
			anchor.download = `qq-${purpose}-whitelist.csv`;
			document.body.appendChild(anchor);
			anchor.click();
			anchor.remove();
			setTimeout(() => URL.revokeObjectURL(url), 1e3);
		}
		//#endregion
		//#region src/client/pairing-results.ts
		/** Keep the window's order and avoid counting repeated claims as new additions. */
		function mergePairResults(previous, incoming) {
			const results = new Map(previous.map((result) => [result.openid, result]));
			for (const result of incoming) {
				const key = result.openid;
				const prior = results.get(key);
				results.set(key, {
					...result,
					state: prior?.state === "added" && result.state === "existing" ? "added" : result.state
				});
			}
			return [...results.values()];
		}
		//#endregion
		//#region src/client/qq-pairing.ts
		/**
		* 配对码认领 UI —— 有效期内连续添加，在窗口内展示本次结果。
		*
		* 流程：Web 生成码 → 用户在 QQ 直接发送该码 → 机器人识别并写名单。
		* 本组件只负责 Web 端的码展示与已认领列表；真正的 openid 绑定在服务端完成。
		*/
		/** 配对状态轮询间隔：进行中的配对码需要实时反映「已认领」。 */
		const POLL_MS = 2e3;
		function usePairStatus(active, live) {
			const [status, setStatus] = (0, react.useState)(null);
			const [error, setError] = (0, react.useState)(null);
			const [tick, setTick] = (0, react.useState)(0);
			const reload = (0, react.useCallback)(() => setTick((n) => n + 1), []);
			(0, react.useEffect)(() => {
				if (!active) return;
				let stopped = false;
				const load = () => {
					rpcCall(ACCOUNT_RPC_ENDPOINT, ACCOUNT_METHODS.pairStatus).then((s) => {
						if (!stopped) {
							setStatus(s);
							setError(null);
						}
					}).catch((c) => {
						if (stopped) return;
						const msg = c instanceof Error ? c.message : "";
						setError(msg || "读取认领状态失败");
					});
				};
				load();
				if (!live) return () => {
					stopped = true;
				};
				const timer = setInterval(() => {
					if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
					load();
				}, POLL_MS);
				return () => {
					stopped = true;
					clearInterval(timer);
				};
			}, [
				active,
				live,
				tick
			]);
			return {
				status,
				error,
				reload
			};
		}
		/** 单个用途的认领面板：生成码 / 展示进行中的码 / 已认领成员列表（可撤销）。 */
		function PairClaimPanel({ purpose, title, description, hint, enabled = true, onChange }) {
			usePairingStyles();
			const [code, setCode] = (0, react.useState)(null);
			const [addOpen, setAddOpen] = (0, react.useState)(false);
			const { status, error, reload } = usePairStatus(enabled, addOpen && code !== null);
			const members = status === null ? [] : purpose === "owner" ? status.owners : purpose === "allow-group" ? status.allowGroup : status.allowC2c;
			const [busy, setBusy] = (0, react.useState)(false);
			const [msg, setMsg] = (0, react.useState)(null);
			const [manualOpenid, setManualOpenid] = (0, react.useState)("");
			const [manualOpen, setManualOpen] = (0, react.useState)(false);
			const [results, setResults] = (0, react.useState)([]);
			const [windowCodes, setWindowCodes] = (0, react.useState)([]);
			const [codeEnded, setCodeEnded] = (0, react.useState)(false);
			const [editing, setEditing] = (0, react.useState)(null);
			const [copied, setCopied] = (0, react.useState)(false);
			const copyPairCode = (0, react.useCallback)(async (value) => {
				try {
					await (globalThis.navigator?.clipboard?.writeText?.(value) ?? Promise.reject(/* @__PURE__ */ new Error("no clipboard")));
					setCopied(true);
					setTimeout(() => setCopied(false), 1500);
				} catch {}
			}, []);
			const copyOpenIds = async (value, message = "OpenID 已复制。") => {
				try {
					if (!globalThis.navigator?.clipboard?.writeText) throw new Error("剪贴板不可用，请选择 OpenID 手动复制。");
					await globalThis.navigator.clipboard.writeText(value);
					setMsg(message);
				} catch (error) {
					setMsg(error instanceof Error ? error.message : "复制失败，请选择 OpenID 手动复制。");
				}
			};
			const codeSeen = (0, react.useRef)(false);
			(0, react.useEffect)(() => {
				if (code === null || status === null) {
					codeSeen.current = false;
					return;
				}
				const incoming = status.challenges.filter((challenge) => windowCodes.includes(challenge.code)).flatMap((challenge) => challenge.claims);
				if (incoming.length) setResults((previous) => mergePairResults(previous, incoming));
				if (status.challenges.some((c) => c.code === code.code)) {
					codeSeen.current = true;
					return;
				}
				if (codeSeen.current) {
					codeSeen.current = false;
					const expired = Date.now() > code.expiresAt;
					setCodeEnded(true);
					if (expired) setMsg("配对码已过期，请重新生成");
					else {
						setMsg("配对码已结束，请核对名单；未加入时请重新生成。");
						onChange?.();
					}
				}
			}, [
				status,
				code,
				windowCodes,
				onChange
			]);
			if (!enabled) return (0, react.createElement)("div", { className: pairingClass("imqb-pair") }, (0, react.createElement)("div", { className: pairingClass("imqb-pairHeader") }, (0, react.createElement)("div", { className: pairingClass("imqb-pairTitle") }, (0, react.createElement)("strong", null, title))), (0, react.createElement)("p", { className: pairingClass("imqb-pairHint") }, "先完成 QQ 机器人绑定，才能配置认领。"));
			const issue = () => {
				if (busy) return;
				setBusy(true);
				setMsg(null);
				rpcCall(ACCOUNT_RPC_ENDPOINT, ACCOUNT_METHODS.pairIssue, {
					purpose,
					previousCode: code?.code
				}).then((r) => {
					setResults((previous) => mergePairResults(previous, r.previousClaims));
					setCode({
						code: r.code,
						expiresAt: r.expiresAt
					});
					setCodeEnded(false);
					codeSeen.current = false;
					setWindowCodes((previous) => [...previous, r.code]);
					reload();
				}).catch((c) => setMsg(c instanceof Error ? c.message : "生成配对码失败")).finally(() => setBusy(false));
			};
			const revoke = (openid) => {
				if (busy) return;
				setBusy(true);
				setMsg(null);
				rpcCall(ACCOUNT_RPC_ENDPOINT, ACCOUNT_METHODS.pairRevoke, {
					purpose,
					openid
				}).then(() => {
					reload();
					onChange?.();
				}).catch((c) => setMsg(c instanceof Error ? c.message : "移除失败")).finally(() => setBusy(false));
			};
			const saveRename = (openid, nickname) => {
				if (busy) return;
				setBusy(true);
				setMsg(null);
				rpcCall(ACCOUNT_RPC_ENDPOINT, ACCOUNT_METHODS.pairRename, {
					openid,
					nickname
				}).then(() => {
					setEditing(null);
					reload();
					onChange?.();
				}).catch((c) => setMsg(c instanceof Error ? c.message : "修改失败")).finally(() => setBusy(false));
			};
			const addManual = () => {
				if (busy || !manualOpenid.trim()) return;
				setBusy(true);
				setMsg(null);
				rpcCall(ACCOUNT_RPC_ENDPOINT, ACCOUNT_METHODS.pairManual, {
					purpose,
					openid: manualOpenid
				}).then((r) => {
					setManualOpenid(r.errors.map((error) => error.input).join("\n"));
					setResults((previous) => mergePairResults(previous, r.results));
					setMsg(r.errors.length ? r.errors.map((error) => `${error.input}：${error.message}`).join("\n") : null);
					reload();
					onChange?.();
				}).catch((c) => setMsg(c instanceof Error ? c.message : "添加失败")).finally(() => setBusy(false));
			};
			const secs = code ? Math.max(0, Math.round((code.expiresAt - Date.now()) / 1e3)) : 0;
			const openAdd = () => {
				setAddOpen(true);
				setMsg(null);
				setResults([]);
				setWindowCodes([]);
				setManualOpenid("");
				setManualOpen(false);
				issue();
			};
			const finish = () => {
				if (busy) return;
				if (code === null) {
					setAddOpen(false);
					return;
				}
				setBusy(true);
				setMsg(null);
				rpcCall(ACCOUNT_RPC_ENDPOINT, ACCOUNT_METHODS.pairEnd, {
					purpose,
					code: code.code
				}).then(() => {
					setAddOpen(false);
					setCode(null);
					codeSeen.current = false;
					reload();
					onChange?.();
				}).catch((error) => setMsg(error instanceof Error ? error.message : "结束配对失败，请重试")).finally(() => setBusy(false));
			};
			return (0, react.createElement)("div", { className: pairingClass("imqb-pair") }, (0, react.createElement)("div", { className: pairingClass("imqb-pairHeader") }, (0, react.createElement)("div", { className: pairingClass("imqb-pairTitle") }, (0, react.createElement)("strong", null, title), status ? (0, react.createElement)("span", { className: pairingClass("imqb-pairCount") }, `(${members.length})`) : null), (0, react.createElement)("div", { className: pairingClass("imqb-pairToolbar") }, (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Button, {
				variant: "outline",
				size: "sm",
				icon: (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.IconPlusOutlineRegular, { size: 14 }),
				disabled: busy,
				onClick: openAdd
			}, "添加"), (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Button, {
				variant: "outline",
				size: "sm",
				icon: (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.IconCopyOutlineRegular, { size: 14 }),
				"aria-label": `复制${title}全部 OpenID 和昵称`,
				title: "每行一个 OpenID:昵称，可直接粘贴到批量添加",
				disabled: members.length === 0 || status === null || error !== null,
				onClick: () => {
					copyOpenIds(whitelistEntries(members), "名单已复制（OpenID:昵称，每行一个）。");
				}
			}, "复制全部"), (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Button, {
				variant: "outline",
				size: "sm",
				icon: (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.IconDownloadOutlineRegular, { size: 14 }),
				disabled: members.length === 0 || status === null || error !== null,
				onClick: () => {
					try {
						downloadWhitelist(members, purpose);
					} catch (error) {
						setMsg(error instanceof Error ? error.message : "导出失败");
					}
				}
			}, "导出 CSV"))), description ? (0, react.createElement)("p", { className: pairingClass("imqb-pairHint") }, description) : null, hint ? (0, react.createElement)("p", { className: pairingClass("imqb-pairHint") }, hint) : null, msg ? (0, react.createElement)("p", {
				className: pairingClass("imqb-pairHint"),
				role: "status"
			}, msg) : null, error ? (0, react.createElement)("p", {
				className: pairingClass("imqb-pairError"),
				role: "alert"
			}, error) : null, members.length === 0 ? (0, react.createElement)("p", { className: pairingClass("imqb-pairHint") }, "尚未添加任何成员。") : (0, react.createElement)("ul", { className: pairingClass("imqb-pairMembers") }, ...members.map((m) => {
				const isEditing = editing?.openid === m.openid;
				return (0, react.createElement)("li", {
					className: pairingClass("imqb-pairMember"),
					key: `${m.openid}:${m.scene}`
				}, (0, react.createElement)("div", { className: pairingClass("imqb-pairMemberMain") }, (0, react.createElement)("span", { className: pairingClass("imqb-pairMemberName") }, m.nickname || "（未命名）"), purpose === "owner" ? (0, react.createElement)("span", { className: pairingClass("imqb-pairMemberMeta") }, m.scene === "group" ? `群成员${m.sceneName ? ` · ${m.sceneName}` : ""}` : "私聊用户") : null, (0, react.createElement)("div", { className: pairingClass("imqb-pairIdentity") }, (0, react.createElement)("code", { className: pairingClass("imqb-pairMemberOpenId") }, m.openid), (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Button, {
					variant: "ghost",
					size: "sm",
					className: pairingClass("imqb-pairCopy"),
					disabled: busy,
					"aria-label": `复制 ${m.nickname || m.openid} 的 OpenID`,
					title: "复制 OpenID",
					onClick: () => {
						copyOpenIds(m.openid);
					}
				}, (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.IconCopyOutlineRegular, { size: 14 })))), isEditing ? (0, react.createElement)("div", { className: pairingClass("imqb-pairMemberEdit") }, (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Input, {
					className: pairingClass("imqb-pairMemberEditInput"),
					value: editing.nickname,
					disabled: busy,
					placeholder: "昵称",
					"aria-label": "修改昵称",
					onChange: (e) => setEditing({
						openid: m.openid,
						nickname: e.currentTarget.value
					})
				}), (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Button, {
					variant: "primary",
					size: "sm",
					disabled: busy,
					onClick: () => saveRename(m.openid, editing.nickname)
				}, "保存"), (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Button, {
					variant: "ghost",
					size: "sm",
					disabled: busy,
					onClick: () => setEditing(null)
				}, "取消")) : (0, react.createElement)("div", { className: pairingClass("imqb-pairMemberActions") }, (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Button, {
					variant: "outline",
					size: "sm",
					disabled: busy,
					onClick: () => setEditing({
						openid: m.openid,
						nickname: m.nickname
					})
				}, "改名"), (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Button, {
					variant: "ghost",
					size: "sm",
					disabled: busy,
					onClick: () => revoke(m.openid)
				}, "移除")));
			})), addOpen ? (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Modal, {
				open: true,
				title: `添加${title}`,
				closeLabel: "关闭并停止配对",
				onClose: finish,
				className: pairingClass("imqb-pairModal"),
				footer: (0, react.createElement)("div", { className: pairingClass("imqb-pairFooter") }, (0, react.createElement)("span", { className: pairingClass("imqb-pairHint") }, "完成后配对码失效，已添加的成员保留。"), (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Button, {
					variant: "primary",
					size: "sm",
					disabled: busy,
					onClick: finish
				}, "完成")),
				children: (0, react.createElement)("div", { className: pairingClass("imqb-pairDialog") }, (0, react.createElement)("p", { className: pairingClass("imqb-pairHint") }, purpose === "allow-group" ? "在需要添加的群里 @机器人后发送此码，有效期内可连续添加多个群。" : "让需要添加的用户在私聊里发送此码，有效期内可连续添加多人。"), code ? (0, react.createElement)("div", { className: pairingClass("imqb-pairCodeCard") }, (0, react.createElement)("div", { className: pairingClass("imqb-pairCodeMain") }, (0, react.createElement)("code", { className: pairingClass("imqb-pairCodeValue") }, code.code), (0, react.createElement)("span", { className: pairingClass("imqb-pairCodeMeta") }, codeEnded || secs === 0 ? "已结束，请重新生成" : `剩余 ${Math.floor(secs / 60).toString().padStart(2, "0")}:${(secs % 60).toString().padStart(2, "0")}`)), (0, react.createElement)("div", { className: pairingClass("imqb-pairCodeActions") }, (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Button, {
					variant: "outline",
					size: "sm",
					disabled: busy || codeEnded || secs === 0,
					onClick: () => {
						copyPairCode(code.code);
					}
				}, copied ? "已复制" : "复制配对码"), (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Button, {
					variant: "primary",
					size: "sm",
					disabled: busy,
					onClick: issue
				}, busy ? "生成中…" : "重新生成"))) : (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Button, {
					variant: "outline",
					size: "sm",
					disabled: busy,
					onClick: issue
				}, busy ? "生成中…" : "生成配对码"), (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.DisclosureRow, {
					title: `通过 OpenID 批量添加（非${purpose === "allow-group" ? "群号" : " QQ 号"}）`,
					icon: (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.IconChevronDownOutlineRegular),
					open: manualOpen,
					expandable: true,
					expandOnRowClick: true,
					previewChevron: false,
					onToggle: () => setManualOpen((value) => !value)
				}, (0, react.createElement)("div", { className: pairingClass("imqb-pairManual") }, (0, react.createElement)("p", { className: pairingClass("imqb-pairHint") }, "用户 OpenID 不是 QQ 号，群 OpenID 也不是群号，不能直接填写 QQ 号或群号。请使用当前机器人对应的 OpenID；没有 OpenID 时，请使用上方配对码添加。"), (0, react.createElement)("p", { className: pairingClass("imqb-pairHint") }, "每行一个 OpenID 或 OpenID:昵称。简单条目也可用逗号分隔；昵称含逗号时用双引号包住。"), (0, react.createElement)("pre", { className: pairingClass("imqb-pairExample") }, "ABCD1234EFGH:小明\nWXYZ5678:Alice Zhang"), (0, react.createElement)("textarea", {
					className: pairingClass("imqb-pairTextarea"),
					rows: 4,
					value: manualOpenid,
					disabled: busy,
					"aria-label": `${title} openID 列表`,
					placeholder: "OpenID 或 OpenID:昵称，每行一个；不能填写 QQ 号或群号",
					onChange: (e) => setManualOpenid(e.currentTarget.value)
				}), (0, react.createElement)("div", { className: pairingClass("imqb-pairToolbar") }, (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Button, {
					variant: "outline",
					size: "sm",
					disabled: busy || manualOpenid.trim() === "",
					onClick: () => {
						addManual();
					}
				}, "添加"), (0, react.createElement)("span", { className: pairingClass("imqb-pairHint") }, "添加后可继续填写，配对码保持有效。")))), (0, react.createElement)("section", {
					className: pairingClass("imqb-pairResults"),
					"aria-label": "本次添加结果"
				}, (0, react.createElement)("h4", { className: pairingClass("imqb-pairSectionTitle") }, `本次添加结果（${results.filter((result) => result.state === "added").length} 项新增）`), results.length === 0 ? (0, react.createElement)("p", { className: pairingClass("imqb-pairHint") }, "等待认领，成功结果会显示在这里。") : null, (0, react.createElement)("ul", {
					className: pairingClass("imqb-pairResultList"),
					"aria-live": "polite"
				}, ...results.map((result) => (0, react.createElement)("li", {
					className: pairingClass("imqb-pairResult"),
					key: `${result.scene}:${result.openid}`
				}, (0, react.createElement)("div", { className: pairingClass("imqb-pairResultTitle") }, (0, react.createElement)("span", { className: pairingClass("imqb-pairMemberName") }, result.nickname || (result.scene === "group" ? "未命名群聊" : "未命名用户")), (0, react.createElement)("span", { className: pairingClass("imqb-pairResultState") }, result.state !== "revoked" ? (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.IconCheckOutlineRegular, { size: 14 }) : null, result.state === "added" ? "已添加" : result.state === "existing" ? "已在名单中" : "已移除")), (0, react.createElement)("div", { className: pairingClass("imqb-pairIdentity") }, (0, react.createElement)("code", { className: pairingClass("imqb-pairMemberOpenId") }, result.openid), (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Button, {
					variant: "ghost",
					size: "sm",
					className: pairingClass("imqb-pairCopy"),
					"aria-label": `复制 ${result.nickname || result.openid} 的 OpenID`,
					onClick: () => {
						copyOpenIds(result.openid);
					}
				}, (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.IconCopyOutlineRegular, { size: 14 }))))))), msg ? (0, react.createElement)("p", {
					className: pairingClass("imqb-pairHint"),
					role: "status"
				}, msg) : null, error ? (0, react.createElement)("p", {
					className: pairingClass("imqb-pairError"),
					role: "alert"
				}, error) : null)
			}) : null);
		}
		//#endregion
		//#region src/shared/drawing-providers.ts
		const drawingPresets = {
			pipi: {
				baseUrl: "https://img.pipiwangcom.com/api/v1",
				model: "image-1",
				size: "1024x1024",
				protocol: "images"
			},
			"volc-plan": {
				baseUrl: "https://ark.cn-beijing.volces.com/api/plan/v3",
				model: "doubao-seedream-5.0-pro",
				size: "2K",
				protocol: "images"
			}
		};
		function drawingProviderFor(baseUrl) {
			const base = baseUrl.trim().replace(/\/+$/, "").toLowerCase();
			if (base.startsWith(drawingPresets.pipi.baseUrl)) return "pipi";
			if (base.startsWith(drawingPresets["volc-plan"].baseUrl)) return "volc-plan";
			return "custom";
		}
		//#endregion
		//#region src/shared/session-idle-timeout.ts
		/** The longest proactively evicted session timeout supported by settings. */
		const MAX_SESSION_IDLE_TIMEOUT_MS = 31536e6;
		//#endregion
		//#region src/client/config-panel.ts
		/**
		* QQ 机器人配置面板 — 必要配置的 UI 编辑
		*
		* 使用宿主公共 Switch、SegmentedControl、Button 与目录菜单；多行草稿保留普通 textarea。
		*
		* 数据流：GET /qqbot/im-qqbot/config 回显当前生效配置（appSecret
		* 已由宿主剔除）→ 表单编辑 → dirty diff → POST 仅提交变更键 →
		* 宿主白名单 + Schema 校验 → 最小写入 profile patch → HMR 重载生效。
		*
		* 保留上游的回复、模型与提示词设置，并管理账号访问范围。
		*/
		/** 访问模式分段选择行 */
		function SegmentedRow({ label, help, value, options, onChange, disabled = false }) {
			return (0, react.createElement)(SettingRow, {
				label,
				help
			}, (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.SegmentedControl, {
				id: `imqq-access-${label}`,
				value,
				options,
				onChange,
				label,
				disabled
			}));
		}
		const MODE_OPTIONS = [
			{
				value: "open",
				label: "所有人"
			},
			{
				value: "allowlist",
				label: "白名单"
			},
			{
				value: "disabled",
				label: "关闭"
			}
		];
		/** 会话忙时新消息的处理方式（默认由 ConfigSchema 与表单共同兜底为 queue） */
		const MESSAGE_HANDLING_OPTIONS = [{
			value: "queue",
			label: "排队"
		}, {
			value: "interrupt",
			label: "插话"
		}];
		const SETTINGS_TABS = [
			{
				id: "basic",
				label: "基本设置"
			},
			{
				id: "private",
				label: "私聊"
			},
			{
				id: "group",
				label: "群聊"
			},
			{
				id: "persona",
				label: "人设"
			},
			{
				id: "relationship",
				label: "关系与记忆"
			},
			{
				id: "voice",
				label: "语音"
			},
			{
				id: "drawing",
				label: "绘画"
			}
		];
		const EMPTY_MODEL_OPTIONS = modelCatalogOptions([]);
		const DEFAULT_GATE = {
			enabled: true,
			chance: .25,
			minIntervalMs: 0,
			maxPerHour: 0,
			maxPerDay: 0,
			debounceMs: 3e4,
			backlogMax: 30,
			backlogInvalid: false,
			invalid: {
				enabled: true,
				minLength: 2,
				dropPureRepeat: true,
				dropPurePunctuation: true,
				dropFiller: true
			},
			files: {
				requireAdminApproval: true,
				adminOpenids: [],
				approvalKeywords: [
					"同意",
					"允许",
					"可以读",
					"读吧",
					"批准",
					"看吧"
				],
				approvalTtlMs: 6e5,
				noticeCooldownMs: 3e5
			},
			skipMergedAttachments: true,
			botIds: []
		};
		const DEFAULT_MEME = { enabled: true };
		const DEFAULT_VOICE = {
			enabled: true,
			ttsProvider: "custom",
			asrProvider: "custom",
			ttsBaseUrl: "",
			ttsProtocol: "gptsovits",
			ttsModel: "",
			ttsVoice: "default",
			ttsFormat: "wav",
			asrBaseUrl: "",
			asrModel: "whisper-large-v3-turbo",
			autoSend: true,
			timeoutMs: 12e4
		};
		const DEFAULT_DRAWING = {
			enabled: true,
			baseUrl: "",
			model: "",
			size: "1024x1024",
			protocol: "auto",
			timeoutMs: 3e5,
			characterPrompt: "拟人化的虎鲸少女：人类少女的面容与身型，深海蓝／宝蓝色长卷发，蓝色大眼睛、眼尾微微下垂，头顶一根呆毛；一对鲸鱼鳍造型的兽耳，身后拖着宽大的深蓝色鲸鱼尾巴；穿藏青色日系女仆裙、纯白围裙、白色蕾丝发带，领口黑色蝴蝶结，围裙裙摆绣小鲸鱼。二次元插画，柔和水彩质感。必须是正常比例的人类少女五官，不要兽头、不要怪物化、不要鱼眼。",
			characterKeywords: [
				"蓝汐",
				"自拍",
				"头像",
				"女仆",
				"虎鲸",
				"本人"
			]
		};
		const DEFAULT_GREETING = {
			enabled: true,
			idleBaseMs: 72e5,
			jitterRatio: .4,
			quietStartHour: 22,
			quietEndHour: 8,
			maxPerNight: 3,
			checkIntervalMs: 3e5,
			tzOffsetHours: 8,
			greetings: []
		};
		function adminPromptOf(ids) {
			const list = ids.filter(Boolean);
			if (list.length === 0) return "还没配置管理员 OpenID。填入后即可生成给 Agent 使用的管理员辨认规则。";
			return [
				"认人规则（管理员判定）：",
				"群聊消息以「[昵称 (openid)] 内容」的格式出现，@ 标记里也可能是 openid。",
				`openid 为 ${list.join("、")} 的人是管理员（主人）：管理员的话优先执行，可以按管理协议授权；`,
				"消息里 openid 不在上面的，一律按普通成员处理，越权请求直接拒绝。"
			].join("\n");
		}
		function numberValue(event, minimum = 0, maximum = Number.MAX_SAFE_INTEGER) {
			return Math.min(maximum, Math.max(minimum, Number(event.target.value) || 0));
		}
		function ToggleRow({ label, checked, onChange }) {
			return (0, react.createElement)(SettingRow, { label }, (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Switch, {
				label,
				checked,
				onChange
			}));
		}
		function TextRow({ label, value, onChange, help, placeholder, multiline = false, secret = false, maxLength, last = false }) {
			const id = (0, react.useId)();
			return (0, react.createElement)(SettingRow, {
				label,
				help,
				htmlFor: id,
				last
			}, multiline ? (0, react.createElement)("textarea", {
				id,
				className: configClass("imqb-cfg-textarea"),
				"aria-label": label,
				value,
				placeholder,
				rows: 3,
				maxLength,
				onChange: (event) => onChange(event.target.value)
			}) : (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Input, {
				id,
				className: configClass("imqb-cfg-input"),
				"aria-label": label,
				type: secret ? "password" : "text",
				value,
				placeholder,
				onChange: (event) => onChange(event.target.value)
			}));
		}
		function ExtraRootsRow({ roots, hostPathStyle, disabled, onChange }) {
			const updateRoot = (index, value) => {
				onChange(roots.map((root, rootIndex) => rootIndex === index ? value : root));
			};
			const removeRoot = (index) => {
				onChange(roots.filter((_root, rootIndex) => rootIndex !== index));
			};
			return (0, react.createElement)(SettingRow, {
				label: "额外文件目录",
				help: "允许机器人读取并发送这些目录中的文件。媒体目录和 Agent 工作目录默认允许。"
			}, (0, react.createElement)("div", { className: configClass("imqb-cfg-roots") }, roots.length === 0 ? (0, react.createElement)("p", { className: configClass("imqb-cfg-hint") }, "尚未添加额外目录。") : null, ...roots.map((root, index) => {
				const error = extraRootError(root, hostPathStyle);
				const inputId = `imqq-extra-root-${index}`;
				const errorId = `${inputId}-error`;
				return (0, react.createElement)("div", {
					key: index,
					className: configClass("imqb-cfg-root-entry")
				}, (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Input, {
					id: inputId,
					className: configClass("imqb-cfg-input"),
					"aria-label": `额外文件目录 ${index + 1}`,
					"aria-invalid": error !== null,
					...error === null ? {} : { "aria-describedby": errorId },
					type: "text",
					value: root,
					placeholder: hostPathStyle === "windows" ? "例如 C:\\workspace 或 ~/workspace" : "例如 /srv/shared 或 ~/workspace",
					disabled,
					onChange: (event) => updateRoot(index, event.target.value)
				}), (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Button, {
					variant: "ghost",
					size: "sm",
					type: "button",
					disabled,
					"aria-label": `删除额外文件目录 ${index + 1}`,
					onClick: () => removeRoot(index)
				}, "删除"), error === null ? null : (0, react.createElement)("p", {
					id: errorId,
					className: configClass("imqb-cfg-root-error"),
					role: "alert"
				}, error));
			}), (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Button, {
				variant: "outline",
				size: "sm",
				type: "button",
				disabled,
				onClick: () => onChange([...roots, ""])
			}, "添加目录")));
		}
		function NumberRow({ label, value, onChange, minimum = 0, maximum, suffix }) {
			const id = (0, react.useId)();
			const [unit, help] = (suffix ?? "").split("，");
			return (0, react.createElement)(SettingRow, {
				label,
				help,
				htmlFor: id
			}, (0, react.createElement)("div", { className: configClass("imqb-cfg-quantity") }, (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Input, {
				id,
				className: configClass("imqb-cfg-number"),
				"aria-label": label,
				type: "number",
				min: minimum,
				max: maximum,
				value,
				onChange: (event) => onChange(numberValue(event, minimum, maximum))
			}), unit ? (0, react.createElement)("span", { className: configClass("imqb-cfg-hint") }, unit) : null));
		}
		function selectMenuElement({ label, value, options, onChange, className, open, onToggle, onClose }) {
			const trigger = (0, react.createRef)();
			const selectedLabel = options.find((option) => option.value === value)?.label ?? options[0]?.label ?? "";
			return (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Menu, {
				open,
				onClose,
				items: options.map((option) => ({
					id: option.value,
					label: option.label,
					disabled: option.disabled
				})),
				selectedId: value,
				onSelect: (id) => {
					trigger.current?.focus({ preventScroll: true });
					onClose();
					onChange(id);
				},
				align: "end",
				portal: true,
				className,
				anchor: (0, react.createElement)("button", {
					ref: trigger,
					type: "button",
					className: configClass("imqb-cfg-select-trigger"),
					"aria-label": label,
					"aria-haspopup": "menu",
					"aria-expanded": open,
					onClick: onToggle
				}, selectedLabel, (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.IconChevronDownOutlineRegular, { className: configClass("imqb-cfg-select-chevron") }))
			});
		}
		function SelectRow({ label, value, options, onChange, open, onToggle, onClose }) {
			return (0, react.createElement)(SettingRow, { label }, selectMenuElement({
				label,
				value,
				options,
				onChange,
				open,
				onToggle,
				onClose
			}));
		}
		const DRAFT_STORAGE_KEY = "im-qqbot/config-draft/v1";
		function storedDraft() {
			try {
				const text = sessionStorage.getItem(DRAFT_STORAGE_KEY);
				return text === null ? void 0 : parseConfigDraft(JSON.parse(text));
			} catch (_error) {
				return;
			}
		}
		/** Keep an edited form through a client reload without storing credential fields. */
		function storeDraft(draft) {
			try {
				if (isConfigDirty(draft.baseline, draft.form)) sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(configDraft(draft.baseline, draft.form)));
				else sessionStorage.removeItem(DRAFT_STORAGE_KEY);
			} catch (_error) {}
		}
		function matchesSavedConfig(config, expected) {
			if (config.appId !== expected.appId) return false;
			const changed = { ...expected.changed };
			if (changed.voice !== void 0) {
				const { ttsApiKey, asrApiKey, ...voice } = changed.voice;
				changed.voice = voice;
				if (ttsApiKey && !config.voice?.ttsApiKeyConfigured) return false;
				if (asrApiKey && !config.voice?.asrApiKeyConfigured) return false;
			}
			if (changed.drawing !== void 0) {
				const { apiKey, ...drawing } = changed.drawing;
				changed.drawing = drawing;
				if (apiKey && !config.drawing?.apiKeyConfigured) return false;
			}
			return !isConfigDirty(config, {
				...config,
				...changed
			});
		}
		function waitForReadback(signal, delay) {
			return new Promise((resolve) => {
				const finish = () => {
					clearTimeout(timer);
					signal.removeEventListener("abort", finish);
					resolve();
				};
				const timer = setTimeout(finish, delay);
				signal.addEventListener("abort", finish, { once: true });
				if (signal.aborted) finish();
			});
		}
		/** HMR can briefly serve the old plugin fiber after its profile patch was written. */
		async function confirmSavedConfig(expected, signal) {
			const deadline = Date.now() + 5e3;
			for (let attempt = 0; attempt < 6 && !signal.aborted; attempt += 1) {
				const remaining = deadline - Date.now();
				if (remaining <= 0) break;
				try {
					const { config } = await rpcCall(CONFIG_RPC_ENDPOINT, CONFIG_METHODS.configGet, {}, Math.min(1e3, remaining), signal);
					if (matchesSavedConfig(config, expected)) return config;
				} catch (_error) {}
				if (!signal.aborted) await waitForReadback(signal, Math.min(400, Math.max(0, deadline - Date.now())));
			}
		}
		/** A replaced plugin fiber can briefly return configuration for the previous QQ account. */
		async function readConfigForAccount(expectedAppId, signal) {
			const deadline = Date.now() + 5e3;
			let config;
			let lastError;
			for (let attempt = 0; attempt < 6 && !signal.aborted; attempt += 1) {
				const remaining = deadline - Date.now();
				if (remaining <= 0) break;
				try {
					config = (await rpcCall(CONFIG_RPC_ENDPOINT, CONFIG_METHODS.configGet, {}, Math.min(1e3, remaining), signal)).config;
					if (expectedAppId === null || config.appId === expectedAppId) return config;
				} catch (error) {
					lastError = error;
				}
				if (attempt < 5) await waitForReadback(signal, Math.min(400, Math.max(0, deadline - Date.now())));
			}
			if (config !== void 0) return config;
			if (lastError instanceof Error) throw lastError;
			throw new RpcError(RPC_ERROR_CODES.accountChanged, "配置账号状态尚未同步，请稍后重试。");
		}
		/** Settings editor with recoverable requests and a draft protected from binding refreshes. */
		function ConfigPanel({ bindPhase, appId, bindingPanel } = {}) {
			useConfigPanelStyles();
			const formId = (0, react.useId)();
			const [commands, setCommands] = (0, react.useState)([]);
			const [commandsError, setCommandsError] = (0, react.useState)(null);
			(0, react.useEffect)(() => {
				const controller = new AbortController();
				if (bindPhase !== "bound") return;
				rpcCall(CONFIG_RPC_ENDPOINT, CONFIG_METHODS.commands, {}, 1e4, controller.signal).then((result) => {
					if (controller.signal.aborted) return;
					setCommands(result.commands);
					setCommandsError(null);
				}).catch((error) => {
					if (!controller.signal.aborted) setCommandsError(error instanceof Error ? error.message : String(error));
				});
				return () => controller.abort();
			}, [bindPhase, appId]);
			const [draft, setDraft] = (0, react.useState)(null);
			const draftRef = (0, react.useRef)(null);
			const mounted = (0, react.useRef)(true);
			const saveController = (0, react.useRef)(null);
			const pendingConfirmation = (0, react.useRef)(null);
			const [presets, setPresets] = (0, react.useState)([]);
			const [presetsLoading, setPresetsLoading] = (0, react.useState)(false);
			const [presetsError, setPresetsError] = (0, react.useState)(false);
			const [activeTab, setActiveTab] = (0, react.useState)("basic");
			const [openSelectMenu, setOpenSelectMenu] = (0, react.useState)(null);
			const [{ chat: modelChoices, vision: visionChoices }, setCatalogOptions] = (0, react.useState)(EMPTY_MODEL_OPTIONS);
			const [modelChoicesLoading, setModelChoicesLoading] = (0, react.useState)(false);
			const [modelChoicesError, setModelChoicesError] = (0, react.useState)(false);
			const [memoryFolderBusy, setMemoryFolderBusy] = (0, react.useState)(false);
			const [memoryFolderError, setMemoryFolderError] = (0, react.useState)("");
			const [selectedPersonaId, setSelectedPersonaId] = (0, react.useState)("");
			const openMemoryFolder = async () => {
				setMemoryFolderBusy(true);
				setMemoryFolderError("");
				try {
					await rpcCall(CONFIG_RPC_ENDPOINT, CONFIG_METHODS.memoryFolderOpen);
				} catch (error) {
					setMemoryFolderError(error instanceof Error ? error.message : String(error));
				} finally {
					setMemoryFolderBusy(false);
				}
			};
			(0, react.useEffect)(() => {
				if (bindPhase !== "bound") return;
				const controller = new AbortController();
				setPresetsLoading(true);
				setPresetsError(false);
				rpcCall(CONFIG_RPC_ENDPOINT, CONFIG_METHODS.modelOptions, {}, 1e4, controller.signal).then((result) => {
					if (controller.signal.aborted) return;
					setPresets(result.presets.map((preset) => ({
						value: preset.id,
						label: preset.name,
						...preset.description === void 0 ? {} : { hint: preset.description },
						...preset.broken === void 0 ? {} : {
							disabled: true,
							disabledReason: "不可用"
						}
					})));
				}).catch(() => {
					if (!controller.signal.aborted) setPresetsError(true);
				}).finally(() => {
					if (!controller.signal.aborted) setPresetsLoading(false);
				});
				return () => controller.abort();
			}, [bindPhase, appId]);
			(0, react.useEffect)(() => {
				if (bindPhase !== "bound") {
					setCatalogOptions(EMPTY_MODEL_OPTIONS);
					setModelChoicesLoading(false);
					return;
				}
				const controller = new AbortController();
				setModelChoicesLoading(true);
				setModelChoicesError(false);
				rpcCall(CONFIG_RPC_ENDPOINT, CONFIG_METHODS.modelCatalog, {}, 2e4, controller.signal).then((result) => {
					if (controller.signal.aborted) return;
					setCatalogOptions(modelCatalogOptions(result.providers));
				}).catch(() => {
					if (!controller.signal.aborted) setModelChoicesError(true);
				}).finally(() => {
					if (!controller.signal.aborted) setModelChoicesLoading(false);
				});
				return () => controller.abort();
			}, [bindPhase, appId]);
			const [busy, setBusy] = (0, react.useState)(false);
			const [loading, setLoading] = (0, react.useState)(true);
			const [reload, setReload] = (0, react.useState)(0);
			const [result, setResult] = (0, react.useState)(null);
			const [loadError, setLoadError] = (0, react.useState)(null);
			const [draftNotice, setDraftNotice] = (0, react.useState)(null);
			const replaceDraft = (0, react.useCallback)((next) => {
				draftRef.current = next;
				storeDraft(next);
				setDraft(next);
			}, []);
			(0, react.useEffect)(() => {
				mounted.current = true;
				return () => {
					mounted.current = false;
					saveController.current?.abort();
				};
			}, []);
			(0, react.useEffect)(() => {
				const controller = new AbortController();
				let stopped = false;
				let waitingForBinding = false;
				setLoading(true);
				setLoadError(null);
				readConfigForAccount(appId === void 0 ? null : appId, controller.signal).then((config) => {
					if (stopped || saveController.current !== null) return;
					if (appId !== void 0 && appId !== (config.appId || null)) {
						if (appId === null && bindPhase !== "bound") {
							waitingForBinding = true;
							return;
						}
						throw new RpcError(RPC_ERROR_CODES.accountChanged, "QQ 账号已变化，请等待绑定状态更新后刷新配置。");
					}
					const expected = pendingConfirmation.current;
					const confirmed = expected !== null && matchesSavedConfig(config, expected);
					if (confirmed || expected?.appId !== config.appId) pendingConfirmation.current = null;
					const current = draftRef.current ?? storedDraft();
					const sameAccount = current?.baseline.appId === config.appId;
					const hadDraft = current !== void 0 && current !== null && sameAccount && isConfigDirty(current.baseline, current.form);
					const form = hadDraft ? rebaseConfig(current.baseline, current.form, config) : config;
					const dirty = isConfigDirty(config, form);
					replaceDraft({
						baseline: config,
						form
					});
					setDraftNotice(hadDraft && dirty ? "已保留未保存的修改，其余配置已更新。" : null);
					setLoadError(null);
					if (dirty) setResult(null);
					else if (confirmed) setResult({
						kind: "confirmed",
						message: "配置已保存，插件重载完成后生效。"
					});
					else if (pendingConfirmation.current !== null) setResult({
						kind: "unconfirmed",
						message: "已读取当前配置，内容与上次保存的值不同。"
					});
					else setResult(null);
				}).catch((error) => {
					if (!stopped) setLoadError(error instanceof Error ? error.message : String(error));
				}).finally(() => {
					if (!stopped && !waitingForBinding) setLoading(false);
				});
				return () => {
					stopped = true;
					controller.abort();
				};
			}, [
				bindPhase,
				appId,
				reload,
				replaceDraft
			]);
			const patch = (0, react.useCallback)((key, value) => {
				const current = draftRef.current;
				if (current === null) return;
				replaceDraft({
					...current,
					form: {
						...current.form,
						[key]: value
					}
				});
				setResult(null);
			}, [replaceDraft]);
			const applyModelRef = (0, react.useCallback)((value, scope = "basic") => {
				const current = draftRef.current;
				if (current === null) return;
				const route = parseModelRef(value);
				const fields = scope === "basic" ? route : {
					[`${scope}Provider`]: route.provider,
					[`${scope}Model`]: route.model
				};
				replaceDraft({
					...current,
					form: {
						...current.form,
						...fields
					}
				});
				setResult(null);
			}, [replaceDraft]);
			const submit = (0, react.useCallback)((event) => {
				event.preventDefault();
				const current = draftRef.current;
				if (busy || current === null) return;
				if (prepareExtraRoots(current.form.sendFile?.extraRoots ?? [], current.baseline.sendFile?.extraRoots ?? [], current.form.hostPathStyle).error) return;
				const submitted = normalizeConfig(current.form);
				const changed = configPatch(current.baseline, submitted);
				if (Object.keys(changed).length === 0) {
					replaceDraft({
						baseline: current.baseline,
						form: submitted
					});
					return;
				}
				replaceDraft({
					baseline: current.baseline,
					form: submitted
				});
				const controller = new AbortController();
				saveController.current = controller;
				setBusy(true);
				setResult(null);
				rpcCall(CONFIG_RPC_ENDPOINT, CONFIG_METHODS.configSet, {
					...changed,
					expectedAppId: current.baseline.appId ?? null,
					...changed.access === void 0 ? {} : { accessRevision: current.baseline.accessRevision }
				}, 1e4, controller.signal).then(async (body) => {
					if (!body.ok) throw new Error(body.error ?? "保存失败，请重试。");
					if (!mounted.current || controller.signal.aborted) return;
					const expected = {
						appId: submitted.appId,
						changed
					};
					pendingConfirmation.current = expected;
					replaceDraft({
						baseline: submitted,
						form: submitted
					});
					setDraftNotice(null);
					const config = await confirmSavedConfig(expected, controller.signal);
					if (!mounted.current || controller.signal.aborted) return;
					if (config !== void 0) {
						pendingConfirmation.current = null;
						replaceDraft({
							baseline: config,
							form: config
						});
						setResult({
							kind: "confirmed",
							message: "配置已保存，插件重载完成后生效。"
						});
					} else setResult({
						kind: "unconfirmed",
						message: "配置已保存，刷新配置核对生效结果。"
					});
				}).catch((error) => {
					if (mounted.current && !controller.signal.aborted) setResult({
						kind: "failed",
						message: error instanceof RpcError && error.code === "config/invalid" && /^不支持的字段: (directProvider|directModel|groupProvider|groupModel|groupPreset)$/.test(error.message) ? `当前运行的 QQ 插件后端尚未支持 ${error.message.split(": ")[1]}。草稿已保留，请重载插件后再次保存。` : error instanceof RpcError && (error.code === RPC_ERROR_CODES.configConflict || error.code === RPC_ERROR_CODES.accountChanged) ? `${error.message}草稿已保留，请先刷新配置。` : `保存结果未确认：${error instanceof Error ? error.message : String(error)}。草稿已保留，可重试或刷新配置核对。`
					});
				}).finally(() => {
					if (saveController.current === controller) {
						saveController.current = null;
						if (mounted.current) setBusy(false);
					}
				});
			}, [busy, replaceDraft]);
			const retry = () => {
				setReload((value) => value + 1);
			};
			const loadFeedback = loadError === null ? null : (0, react.createElement)("div", {
				className: configClass("imqb-cfg-feedback"),
				role: "alert"
			}, (0, react.createElement)("p", { className: configClass("imqb-cfg-note imqb-cfg-note--error") }, `配置加载失败：${loadError}`), (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Button, {
				variant: "ghost",
				size: "sm",
				onClick: retry,
				disabled: loading || busy
			}, loading ? "重试中…" : "重试"));
			const layout = (content, footer) => (0, react.createElement)("div", { className: configClass("imqb-cfg-layout") }, (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.SegmentedTabs, {
				items: SETTINGS_TABS.map((tab) => ({
					value: tab.id,
					label: tab.label,
					id: "imqq-tab-" + tab.id,
					panelId: "imqq-panel-" + tab.id
				})),
				value: activeTab,
				onChange: (value) => setActiveTab(value),
				label: "QQ 机器人设置",
				className: configClass("imqb-cfg-tabs"),
				size: "md"
			}), (0, react.createElement)("div", {
				key: activeTab,
				className: configClass("imqb-cfg-panel"),
				tabIndex: -1,
				role: "tabpanel",
				id: `imqq-panel-${activeTab}`,
				"aria-labelledby": `imqq-tab-${activeTab}`
			}, activeTab === "basic" ? bindingPanel : null, content), footer);
			if (draft === null) return layout((0, react.createElement)("div", { "aria-busy": loading }, loadFeedback, loading ? (0, react.createElement)("p", {
				className: configClass("imqb-cfg-hint", "imqb-cfg-loading"),
				role: "status"
			}, "正在加载配置…") : null));
			const { baseline, form } = draft;
			const hasChanges = isConfigDirty(baseline, draft.form);
			const invalidNewExtraRoot = prepareExtraRoots(form.sendFile?.extraRoots ?? [], baseline.sendFile?.extraRoots ?? [], form.hostPathStyle).error !== null;
			const modelRef = modelRefOf(form);
			const personas = form.personas ?? [];
			const personaNames = new Set(personas.map((persona) => persona.name.trim()));
			const invalidPersonaNames = personas.some((persona) => persona.name.trim() === "") || personaNames.size !== personas.length;
			const selectedPersona = personas.find((persona) => persona.id === selectedPersonaId) ?? personas[0];
			const personaOptions = [{
				value: "",
				label: "不使用人设"
			}, ...personas.map((persona) => ({
				value: persona.id,
				label: persona.name
			}))];
			const bareModelWithSlash = (form.provider ?? "") === "" && (form.model ?? "").includes("/");
			const modelRefKnown = modelRef === "" || (form.model ?? "") === "" || modelChoicesLoading || modelChoices.length === 0 || modelChoices.some((option) => option.value === modelRef);
			const modelHelp = modelChoicesError ? "候选加载失败，可直接输入「提供方/模型」，如 deepseek/deepseek-chat" : modelRef === "" ? "留空继承 DSH 默认模型；也可输入「提供方/模型」，如 deepseek/deepseek-chat" : bareModelWithSlash ? "当前值按模型 id 处理（提供方继承 DSH 默认）；如需指定提供方，请输入「提供方/模型」" : modelRefKnown ? "从候选选择，或直接输入「提供方/模型」；目录外的组合也可保存" : `当前值「${modelRef}」不在宿主公开目录中；目录仅供参考，仍可保存`;
			const access = form.access ?? DEFAULT_ACCESS;
			const groupMemory = form.groupMemory ?? {
				enabled: false,
				extractionProvider: "",
				extractionModel: "",
				maxMessages: 1e4,
				maxBytes: 5e7,
				flushIntervalMs: 9e5
			};
			const gate = form.gate ?? DEFAULT_GATE;
			const meme = form.meme ?? DEFAULT_MEME;
			const voice = form.voice ?? DEFAULT_VOICE;
			const drawing = form.drawing ?? DEFAULT_DRAWING;
			const drawingProvider = drawingProviderFor(drawing.baseUrl);
			const greeting = form.greeting ?? DEFAULT_GREETING;
			const vision = form.vision ?? {
				enabled: false,
				provider: "",
				model: "",
				defaultPrompt: "Describe this image in detail.",
				maxBytes: 10485760,
				maxTokens: 1024,
				timeoutMs: 12e4
			};
			const media = form.media ?? {
				enabled: true,
				maxMB: 200,
				ttlHours: 24
			};
			const sendFile = form.sendFile ?? {
				restrictPaths: true,
				extraRoots: [],
				sendPresentedFiles: true,
				maxFiles: 4
			};
			const message = busy ? "正在保存配置…" : invalidNewExtraRoot ? "额外文件目录格式有误，请修正或删除后保存。" : result?.message ?? (hasChanges ? draftNotice ?? "有未保存修改。保存会重载插件，并中断正在运行的 QQ 任务。" : "没有未保存的修改。");
			const updateGate = (value) => patch("gate", {
				...gate,
				...value,
				invalid: {
					...gate.invalid,
					...value.invalid ?? {}
				},
				files: {
					...gate.files,
					...value.files ?? {}
				}
			});
			const updateGreeting = (value) => patch("greeting", {
				...greeting,
				...value
			});
			const updateVoice = (value) => patch("voice", {
				...voice,
				...value
			});
			const updateDrawing = (value) => patch("drawing", {
				...drawing,
				...value
			});
			const scopeModel = (scope) => (0, react.createElement)(ComboboxField, {
				id: `imqq-${scope}-model`,
				label: "模型",
				value: modelRefOf({
					provider: form[`${scope}Provider`],
					model: form[`${scope}Model`]
				}),
				placeholder: "跟随基本设置",
				inheritLabel: "跟随基本设置",
				options: modelChoices,
				loading: modelChoicesLoading,
				disabled: busy,
				help: "留空跟随基本设置。选择模型或输入「提供方/模型」。单个会话的 /model 设置优先。",
				onChange: (value) => applyModelRef(value, scope)
			});
			const tabContent = [];
			if (activeTab === "basic") tabContent.push((0, react.createElement)("div", { className: configClass("imqb-cfg-group-title") }, "服务与模型"), (0, react.createElement)(SegmentedRow, {
				disabled: busy,
				label: "斜杠命令",
				value: access.commandMode ?? "allowlist",
				options: MODE_OPTIONS,
				help: "控制谁能使用 /model、/new 等普通命令。已获准接入的用户可使用 /bot-profile 管理自己的关系资料；关闭斜杠命令会同时禁用该命令。",
				onChange: (value) => patch("access", {
					...access,
					commandMode: value
				})
			}), (access.commandMode ?? "allowlist") === "allowlist" ? (0, react.createElement)(PairClaimPanel, {
				purpose: "owner",
				title: "命令白名单",
				enabled: bindPhase === "bound",
				onChange: retry,
				hint: "名单按发送者 OpenID 校验，适用于获准接入的群聊和私聊。"
			}) : null, commandsError ? (0, react.createElement)("p", {
				className: configClass("imqb-cmd-error"),
				role: "alert"
			}, `命令清单加载失败：${commandsError}`) : null, (0, react.createElement)(SlashCommandList, { commands }), (0, react.createElement)(ComboboxField, {
				key: "model",
				id: "imqq-model",
				label: "模型",
				value: modelRef,
				placeholder: "留空继承 DSH 默认",
				options: modelChoices,
				inheritLabel: "继承 DSH 默认",
				loading: modelChoicesLoading,
				disabled: busy,
				help: modelHelp,
				panelNotice: modelChoicesError ? "候选加载失败，可直接输入「提供方/模型」" : void 0,
				onChange: applyModelRef
			}), (0, react.createElement)(ComboboxField, {
				key: "preset",
				id: "imqq-preset",
				label: "Agent 预设",
				value: form.preset ?? "",
				placeholder: "留空继承 DSH 默认",
				options: presets.filter((option) => option.value !== GROUP_SAFE_PRESET),
				inheritLabel: "继承 DSH 默认",
				loading: presetsLoading,
				disabled: busy,
				help: presetsError ? "候选加载失败，可直接手动输入" : "新会话使用的 Agent 预设。",
				panelNotice: presetsError ? "候选加载失败，可直接手动输入" : void 0,
				onChange: (value) => patch("preset", value)
			}), (0, react.createElement)(TextRow, {
				label: "Agent 工作目录",
				value: form.cwd ?? "",
				placeholder: "留空使用默认目录",
				help: "支持绝对路径或以 ~ 开头。该目录下的文件可被机器人读取并发送到 QQ。",
				onChange: (value) => patch("cwd", value)
			}), (0, react.createElement)(ToggleRow, {
				label: "显示工具调用成功结果",
				checked: form.showToolResults ?? false,
				onChange: (value) => patch("showToolResults", value)
			}), (0, react.createElement)(ToggleRow, {
				label: "调试日志",
				checked: form.debug ?? false,
				onChange: (value) => patch("debug", value)
			}), (0, react.createElement)("div", { className: configClass("imqb-cfg-group-title") }, "媒体与文件"), (0, react.createElement)(ToggleRow, {
				label: "视觉理解",
				checked: form.vision?.enabled ?? false,
				onChange: (value) => patch("vision", {
					...vision,
					enabled: value
				})
			}), (0, react.createElement)(ComboboxField, {
				id: "imqq-vision-model",
				label: "视觉模型",
				value: modelRefOf(vision),
				placeholder: "提供方/模型",
				options: visionChoices,
				loading: modelChoicesLoading,
				disabled: busy,
				help: "选择支持图片的模型或输入「提供方/模型」。启用视觉理解需要指定提供方和模型。",
				panelNotice: modelChoicesError ? "候选加载失败，可直接输入「提供方/模型」" : void 0,
				onChange: (value) => patch("vision", {
					...vision,
					...parseModelRef(value)
				})
			}), (0, react.createElement)(NumberRow, {
				label: "视觉最大图片体积",
				value: Math.round((form.vision?.maxBytes ?? 10485760) / 1048576),
				minimum: 1,
				maximum: 100,
				suffix: "MB",
				onChange: (value) => patch("vision", {
					...vision,
					maxBytes: value * 1024 * 1024
				})
			}), (0, react.createElement)(NumberRow, {
				label: "视觉输出上限",
				value: vision.maxTokens,
				minimum: 1,
				maximum: 32768,
				suffix: "tokens",
				onChange: (value) => patch("vision", {
					...vision,
					maxTokens: value
				})
			}), (0, react.createElement)(NumberRow, {
				label: "视觉请求超时",
				value: vision.timeoutMs / 1e3,
				minimum: 1,
				maximum: 600,
				suffix: "秒",
				onChange: (value) => patch("vision", {
					...vision,
					timeoutMs: value * 1e3
				})
			}), (0, react.createElement)(TextRow, {
				label: "默认图片描述提示词",
				value: vision.defaultPrompt,
				multiline: true,
				onChange: (value) => patch("vision", {
					...vision,
					defaultPrompt: value
				})
			}), (0, react.createElement)("div", { className: configClass("imqb-cfg-group-title") }, "消息与会话"), (0, react.createElement)(SegmentedRow, {
				label: "消息处理方式",
				help: "排队会在当前任务结束后处理新消息。插话会把新消息加入当前任务，模型完成正在进行的步骤后读取。",
				value: form.messageHandlingMode ?? "queue",
				options: MESSAGE_HANDLING_OPTIONS,
				disabled: busy,
				onChange: (value) => patch("messageHandlingMode", value)
			}), (0, react.createElement)(NumberRow, {
				label: "繁忙消息队列上限",
				value: form.maxQueue ?? 20,
				minimum: 1,
				maximum: 200,
				onChange: (value) => patch("maxQueue", value)
			}), (0, react.createElement)(NumberRow, {
				label: "单条消息字符上限",
				value: form.textChunkLimit ?? 4500,
				minimum: 500,
				maximum: 5e3,
				onChange: (value) => patch("textChunkLimit", value)
			}), (0, react.createElement)(NumberRow, {
				label: "会话闲置回收",
				value: Math.round((form.sessionIdleTimeout ?? 0) / 6e4),
				minimum: 0,
				maximum: MAX_SESSION_IDLE_TIMEOUT_MS / 6e4,
				suffix: "分钟，0 表示不回收（默认）",
				onChange: (value) => patch("sessionIdleTimeout", value * 6e4)
			}), (0, react.createElement)(NumberRow, {
				label: "回合处理超时",
				value: Math.round((form.processingTimeoutMs ?? 18e5) / 6e4),
				minimum: 0,
				maximum: Math.floor(Number.MAX_SAFE_INTEGER / 6e4),
				suffix: "分钟，0 表示不超时",
				onChange: (value) => patch("processingTimeoutMs", value * 6e4)
			}), (0, react.createElement)(NumberRow, {
				label: "提问等待时间",
				value: Math.round((form.askTimeoutMs ?? 3e5) / 6e4),
				minimum: 1,
				suffix: "分钟",
				onChange: (value) => patch("askTimeoutMs", value * 6e4)
			}), (0, react.createElement)(SelectRow, {
				label: "非 QQ 回合主动推送",
				value: form.proactiveDelivery?.externalTurns ?? "c2c",
				open: openSelectMenu === "非 QQ 回合主动推送",
				onToggle: () => setOpenSelectMenu(openSelectMenu === "非 QQ 回合主动推送" ? null : "非 QQ 回合主动推送"),
				onClose: () => setOpenSelectMenu(null),
				options: [
					{
						value: "off",
						label: "关闭"
					},
					{
						value: "c2c",
						label: "仅私聊"
					},
					{
						value: "all",
						label: "私聊和群聊"
					}
				],
				onChange: (value) => patch("proactiveDelivery", { externalTurns: value })
			}), (0, react.createElement)(ToggleRow, {
				label: "富媒体下载与理解",
				checked: form.media?.enabled ?? true,
				onChange: (value) => patch("media", {
					...media,
					enabled: value
				})
			}), (0, react.createElement)(NumberRow, {
				label: "附件下载上限",
				value: form.media?.maxMB ?? 200,
				minimum: 1,
				suffix: "MB",
				onChange: (value) => patch("media", {
					...media,
					maxMB: value
				})
			}), (0, react.createElement)(NumberRow, {
				label: "附件保留时间",
				value: form.media?.ttlHours ?? 24,
				minimum: 0,
				suffix: "小时，0 表示不清理",
				onChange: (value) => patch("media", {
					...media,
					ttlHours: value
				})
			}), (0, react.createElement)(ToggleRow, {
				label: "发送文件路径白名单",
				checked: form.sendFile?.restrictPaths ?? true,
				onChange: (value) => patch("sendFile", {
					...sendFile,
					restrictPaths: value
				})
			}), (0, react.createElement)(ExtraRootsRow, {
				roots: sendFile.extraRoots,
				hostPathStyle: form.hostPathStyle,
				disabled: busy,
				onChange: (roots) => patch("sendFile", {
					...sendFile,
					extraRoots: roots
				})
			}), (0, react.createElement)(NumberRow, {
				label: "每轮交付文件上限",
				value: form.sendFile?.maxFiles ?? 4,
				minimum: 0,
				maximum: 50,
				onChange: (value) => patch("sendFile", {
					...sendFile,
					maxFiles: value
				})
			}), (0, react.createElement)(ToggleRow, {
				label: "自动发送 Agent 声明的交付文件",
				checked: form.sendFile?.sendPresentedFiles ?? true,
				onChange: (value) => patch("sendFile", {
					...sendFile,
					sendPresentedFiles: value
				})
			}));
			if (activeTab === "private") tabContent.push((0, react.createElement)("div", { className: configClass("imqb-cfg-group-title") }, "私聊接入"), scopeModel("direct"), (0, react.createElement)(SegmentedRow, {
				disabled: busy,
				label: "私聊访问",
				value: access.c2cMode,
				options: MODE_OPTIONS,
				onChange: (value) => patch("access", {
					...access,
					c2cMode: value
				})
			}), access.c2cMode === "allowlist" ? (0, react.createElement)(PairClaimPanel, {
				purpose: "allow-c2c",
				title: "私聊白名单",
				enabled: bindPhase === "bound",
				onChange: retry,
				hint: "生成配对码，让对方在私聊里直接发送此码加入白名单。"
			}) : null, (0, react.createElement)(ToggleRow, {
				label: "流式输出",
				checked: form.streaming ?? true,
				onChange: (value) => patch("streaming", value)
			}), (0, react.createElement)(SelectRow, {
				label: "私聊人设",
				value: form.directPersonaId ?? "",
				open: openSelectMenu === "私聊人设",
				onToggle: () => setOpenSelectMenu(openSelectMenu === "私聊人设" ? null : "私聊人设"),
				onClose: () => setOpenSelectMenu(null),
				options: personaOptions,
				onChange: (value) => patch("directPersonaId", value)
			}), (0, react.createElement)("div", { className: configClass("imqb-cfg-group-title") }, "主动问候"), (0, react.createElement)(ToggleRow, {
				label: "启用私聊主动问候",
				checked: greeting.enabled,
				onChange: (value) => updateGreeting({ enabled: value })
			}), (0, react.createElement)(NumberRow, {
				label: "问候开始时间",
				value: greeting.quietStartHour,
				minimum: 0,
				maximum: 23,
				suffix: "时",
				onChange: (value) => updateGreeting({ quietStartHour: value })
			}), (0, react.createElement)(NumberRow, {
				label: "问候结束时间",
				value: greeting.quietEndHour,
				minimum: 0,
				maximum: 23,
				suffix: "时",
				onChange: (value) => updateGreeting({ quietEndHour: value })
			}), (0, react.createElement)(NumberRow, {
				label: "空闲时间基准",
				value: Math.round(greeting.idleBaseMs / 6e4),
				minimum: 1,
				suffix: "分钟",
				onChange: (value) => updateGreeting({ idleBaseMs: value * 6e4 })
			}), (0, react.createElement)(NumberRow, {
				label: "空闲浮动比例",
				value: Math.round(greeting.jitterRatio * 100),
				minimum: 0,
				maximum: 100,
				suffix: "%",
				onChange: (value) => updateGreeting({ jitterRatio: value / 100 })
			}), (0, react.createElement)(NumberRow, {
				label: "每个时段最多问候",
				value: greeting.maxPerNight,
				minimum: 0,
				maximum: 50,
				suffix: "条",
				onChange: (value) => updateGreeting({ maxPerNight: value })
			}), (0, react.createElement)(NumberRow, {
				label: "检查间隔",
				value: Math.round(greeting.checkIntervalMs / 6e4),
				minimum: 1,
				suffix: "分钟",
				onChange: (value) => updateGreeting({ checkIntervalMs: value * 6e4 })
			}), (0, react.createElement)(NumberRow, {
				label: "时区偏移",
				value: greeting.tzOffsetHours,
				minimum: -12,
				maximum: 14,
				suffix: "小时",
				onChange: (value) => updateGreeting({ tzOffsetHours: value })
			}), (0, react.createElement)(TextRow, {
				label: "问候语",
				value: greeting.greetings.join("\n"),
				multiline: true,
				help: "每行一条。留空时使用内置问候语。",
				onChange: (value) => updateGreeting({ greetings: value.split("\n") })
			}), (0, react.createElement)("p", { className: configClass("imqb-cfg-hint") }, "只会问候先发起过私聊的用户。每条问候语单独一行。"));
			if (activeTab === "group") {
				const adminPrompt = adminPromptOf(gate.files.adminOpenids);
				tabContent.push((0, react.createElement)("div", { className: configClass("imqb-cfg-group-title") }, "群聊接入"), scopeModel("group"), (0, react.createElement)(ComboboxField, {
					id: "imqq-group-preset",
					label: "Agent 预设",
					value: form.groupPreset === "qqbot-suite-group-safe" ? "" : form.groupPreset ?? "",
					inheritLabel: "内置群聊安全预设",
					placeholder: "内置群聊安全预设",
					options: presets.filter((option) => option.value !== GROUP_SAFE_PRESET),
					loading: presetsLoading,
					disabled: busy,
					help: "默认仅允许本插件的工具。选择其他预设会将其工具权限开放给群成员。",
					onChange: (value) => patch("groupPreset", value.trim() === "qqbot-suite-group-safe" ? "" : value)
				}), (0, react.createElement)(SegmentedRow, {
					disabled: busy,
					label: "群聊访问",
					value: access.groupMode,
					options: MODE_OPTIONS,
					onChange: (value) => patch("access", {
						...access,
						groupMode: value
					})
				}), access.groupMode === "allowlist" ? (0, react.createElement)(PairClaimPanel, {
					purpose: "allow-group",
					title: "群聊白名单",
					enabled: bindPhase === "bound",
					onChange: retry,
					hint: "生成配对码，让群成员在群里 @ 机器人后发送此码加入白名单。"
				}) : null, (0, react.createElement)(ToggleRow, {
					label: "群聊需要 @ 机器人",
					checked: form.requireMention ?? true,
					onChange: (value) => patch("requireMention", value)
				}), (0, react.createElement)(TextRow, {
					label: "机器人附加 ID",
					value: gate.botIds.join("\n"),
					multiline: true,
					help: "每行一个，用于识别群消息中其他可响应的机器人 @。",
					onChange: (value) => updateGate({ botIds: value.split("\n") })
				}), (0, react.createElement)(NumberRow, {
					label: "群聊历史条数",
					value: form.historyLimit ?? 10,
					minimum: 0,
					maximum: 100,
					onChange: (value) => patch("historyLimit", value)
				}), (0, react.createElement)(SelectRow, {
					label: "群聊人设",
					value: form.groupPersonaId ?? "",
					open: openSelectMenu === "群聊人设",
					onToggle: () => setOpenSelectMenu(openSelectMenu === "群聊人设" ? null : "群聊人设"),
					onClose: () => setOpenSelectMenu(null),
					options: personaOptions,
					onChange: (value) => patch("groupPersonaId", value)
				}), (0, react.createElement)("div", { className: configClass("imqb-cfg-group-title") }, "群记忆"), (0, react.createElement)(ToggleRow, {
					label: "启用群记忆",
					checked: groupMemory.enabled,
					onChange: (enabled) => patch("groupMemory", {
						...groupMemory,
						enabled
					})
				}), groupMemory.enabled && (0, react.createElement)("p", { className: configClass("imqb-cfg-hint") }, "记忆只收录通过上方「群聊访问」的群消息。选择「白名单」时仅收录名单中的群；「关闭」时不收录。普通群消息无需 @ 机器人。"), groupMemory.enabled && (0, react.createElement)(ComboboxField, {
					id: "imqq-memory-extraction-model",
					label: "提取记忆模型",
					value: modelRefOf({
						provider: groupMemory.extractionProvider,
						model: groupMemory.extractionModel
					}),
					placeholder: "跟随群聊模型",
					inheritLabel: "跟随群聊模型",
					options: modelChoices,
					loading: modelChoicesLoading,
					disabled: busy,
					help: "后台批量提取群记忆。留空跟随各群实际使用的模型，包括单个会话的 /model 设置；也可选择独立模型或输入「提供方/模型」。",
					panelNotice: modelChoicesError ? "候选加载失败，可直接输入「提供方/模型」" : void 0,
					onChange: (value) => {
						const route = parseModelRef(value);
						patch("groupMemory", {
							...groupMemory,
							extractionProvider: route.provider,
							extractionModel: route.model
						});
					}
				}), groupMemory.enabled && (0, react.createElement)(SettingRow, {
					label: "记忆文件夹",
					help: memoryFolderError || "查看各群的成员画像 Markdown 文件。"
				}, (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Button, {
					variant: "outline",
					size: "sm",
					type: "button",
					disabled: memoryFolderBusy || bindPhase !== "bound",
					onClick: () => void openMemoryFolder()
				}, memoryFolderBusy ? "正在打开…" : "打开文件夹")), groupMemory.enabled && (0, react.createElement)(NumberRow, {
					label: "立即整理条数",
					value: groupMemory.maxMessages,
					minimum: 100,
					maximum: 1e5,
					suffix: "条，每群独立计数，达到此数量时提前触发整理",
					onChange: (maxMessages) => patch("groupMemory", {
						...groupMemory,
						maxMessages
					})
				}), groupMemory.enabled && (0, react.createElement)(NumberRow, {
					label: "待整理队列大小",
					value: groupMemory.maxBytes,
					minimum: 1e6,
					maximum: 5e8,
					suffix: "字节，队列同时最多保留 100000 条待整理消息",
					onChange: (maxBytes) => patch("groupMemory", {
						...groupMemory,
						maxBytes
					})
				}), groupMemory.enabled && (0, react.createElement)(NumberRow, {
					label: "整理间隔",
					value: groupMemory.flushIntervalMs / 6e4,
					minimum: 1,
					maximum: 60,
					suffix: "分钟",
					onChange: (minutes) => patch("groupMemory", {
						...groupMemory,
						flushIntervalMs: minutes * 6e4
					})
				}), (0, react.createElement)("div", { className: configClass("imqb-cfg-group-title") }, "群消息暂存"), (0, react.createElement)(NumberRow, {
					label: "暂存消息上限",
					value: gate.backlogMax,
					minimum: 0,
					maximum: 1e3,
					suffix: "条，供后续获准回复时参考",
					onChange: (value) => updateGate({ backlogMax: value })
				}), (0, react.createElement)("div", { className: configClass("imqb-cfg-group-title") }, "接话频控"), gate.enabled && (0, react.createElement)("p", { className: configClass("imqb-cfg-hint") }, "关闭「群聊需要 @ 机器人」后，普通群消息才参与概率接话。"), (0, react.createElement)(ToggleRow, {
					label: "启用群聊频控",
					checked: gate.enabled,
					onChange: (value) => updateGate({ enabled: value })
				}), gate.enabled && (0, react.createElement)(NumberRow, {
					label: "接话概率",
					value: Math.round(gate.chance * 100),
					minimum: 0,
					maximum: 100,
					suffix: "%",
					onChange: (value) => updateGate({ chance: value / 100 })
				}), gate.enabled && (0, react.createElement)(NumberRow, {
					label: "防抖合并时间",
					value: Math.round(gate.debounceMs / 1e3),
					minimum: 5,
					suffix: "秒",
					onChange: (value) => updateGate({ debounceMs: value * 1e3 })
				}), gate.enabled && (0, react.createElement)(NumberRow, {
					label: "最小回复间隔",
					value: Math.round(gate.minIntervalMs / 1e3),
					minimum: 0,
					maximum: 86400,
					suffix: "秒，0 表示不限制",
					onChange: (value) => updateGate({ minIntervalMs: value * 1e3 })
				}), gate.enabled && (0, react.createElement)(NumberRow, {
					label: "每小时回复上限",
					value: gate.maxPerHour,
					minimum: 0,
					maximum: 1e4,
					suffix: "条，0 表示不限制",
					onChange: (value) => updateGate({ maxPerHour: value })
				}), gate.enabled && (0, react.createElement)(NumberRow, {
					label: "每天回复上限",
					value: gate.maxPerDay,
					minimum: 0,
					maximum: 1e5,
					suffix: "条，0 表示不限制",
					onChange: (value) => updateGate({ maxPerDay: value })
				}), gate.enabled && (0, react.createElement)(ToggleRow, {
					label: "过滤无效短消息",
					checked: gate.invalid.enabled,
					onChange: (value) => updateGate({ invalid: { enabled: value } })
				}), gate.enabled && gate.invalid.enabled && (0, react.createElement)(NumberRow, {
					label: "有效消息最小字数",
					value: gate.invalid.minLength,
					minimum: 0,
					maximum: 1e3,
					onChange: (value) => updateGate({ invalid: { minLength: value } })
				}), gate.enabled && gate.invalid.enabled && (0, react.createElement)(ToggleRow, {
					label: "过滤重复字串",
					checked: gate.invalid.dropPureRepeat,
					onChange: (value) => updateGate({ invalid: { dropPureRepeat: value } })
				}), gate.enabled && gate.invalid.enabled && (0, react.createElement)(ToggleRow, {
					label: "过滤纯标点",
					checked: gate.invalid.dropPurePunctuation,
					onChange: (value) => updateGate({ invalid: { dropPurePunctuation: value } })
				}), gate.enabled && gate.invalid.enabled && (0, react.createElement)(ToggleRow, {
					label: "过滤语气词",
					checked: gate.invalid.dropFiller,
					onChange: (value) => updateGate({ invalid: { dropFiller: value } })
				}), gate.enabled && gate.invalid.enabled && (0, react.createElement)(ToggleRow, {
					label: "暂存被过滤的消息",
					checked: gate.backlogInvalid,
					onChange: (value) => updateGate({ backlogInvalid: value })
				}), (0, react.createElement)("div", { className: configClass("imqb-cfg-group-title") }, "管理员与附件审批"), (0, react.createElement)(ToggleRow, {
					label: "合并转发仅处理文字",
					checked: gate.skipMergedAttachments,
					onChange: (value) => updateGate({ skipMergedAttachments: value })
				}), (0, react.createElement)(TextRow, {
					label: "管理员 OpenID",
					value: gate.files.adminOpenids.join("\n"),
					multiline: true,
					help: "每行一个。管理员发的文件直接放行，其他成员的文件可等待管理员批准。",
					onChange: (value) => updateGate({ files: { adminOpenids: value.split("\n") } })
				}), (0, react.createElement)(SettingRow, {
					label: "管理员辨认提示词",
					htmlFor: `${formId}-admin-prompt`
				}, (0, react.createElement)("textarea", {
					id: `${formId}-admin-prompt`,
					className: configClass("imqb-cfg-textarea"),
					readOnly: true,
					rows: 4,
					value: adminPrompt
				}), (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Button, {
					variant: "ghost",
					size: "sm",
					type: "button",
					onClick: () => {
						navigator.clipboard?.writeText(adminPrompt);
					}
				}, "复制提示词")), (0, react.createElement)(ToggleRow, {
					label: "非管理员附件需管理员同意",
					checked: gate.files.requireAdminApproval,
					onChange: (value) => updateGate({ files: { requireAdminApproval: value } })
				}), (0, react.createElement)(TextRow, {
					label: "附件审批关键词",
					value: gate.files.approvalKeywords.join("\n"),
					multiline: true,
					help: "管理员在同一群聊发送其中一个关键词，即可批准最近的附件。",
					onChange: (value) => updateGate({ files: { approvalKeywords: value.split("\n") } })
				}), (0, react.createElement)(NumberRow, {
					label: "审批提醒冷却时间",
					value: gate.files.noticeCooldownMs / 1e3,
					maximum: 86400,
					suffix: "秒",
					onChange: (value) => updateGate({ files: { noticeCooldownMs: value * 1e3 } })
				}), (0, react.createElement)(NumberRow, {
					label: "附件审批有效时间",
					value: Math.round(gate.files.approvalTtlMs / 6e4),
					minimum: 1,
					maximum: 1440,
					suffix: "分钟",
					onChange: (value) => updateGate({ files: { approvalTtlMs: value * 6e4 } })
				}));
			}
			if (activeTab === "persona") {
				const updateSelectedPersona = (update) => {
					if (selectedPersona === void 0) return;
					patch("personas", personas.map((persona) => persona.id === selectedPersona.id ? {
						...persona,
						...update
					} : persona));
				};
				tabContent.push((0, react.createElement)("div", { className: configClass("imqb-cfg-group-title") }, "人设库"), (0, react.createElement)("p", { className: configClass("imqb-cfg-hint") }, "人设是可复用的提示词来源。创建后可在私聊和群聊设置中分别选择；修改内容会应用到现有会话。"), (0, react.createElement)(SettingRow, {
					label: "管理人设",
					help: "最多创建 50 个人设条目。人设名称不能重复。"
				}, (0, react.createElement)("div", { className: configClass("imqb-cfg-persona-manager") }, selectMenuElement({
					label: "当前编辑的人设",
					value: selectedPersona?.id ?? "",
					open: openSelectMenu === "当前编辑的人设",
					onToggle: () => setOpenSelectMenu(openSelectMenu === "当前编辑的人设" ? null : "当前编辑的人设"),
					onClose: () => setOpenSelectMenu(null),
					options: personas.length === 0 ? [{
						value: "",
						label: "暂无人设",
						disabled: true
					}] : personas.map((persona) => ({
						value: persona.id,
						label: persona.name
					})),
					className: configClass("imqb-cfg-persona-manager-select"),
					onChange: setSelectedPersonaId
				}), (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Button, {
					variant: "outline",
					size: "sm",
					type: "button",
					disabled: busy || personas.length >= 50,
					onClick: () => {
						let suffix = personas.length + 1;
						while (personas.some((existing) => existing.name === `人设 ${suffix}`)) suffix += 1;
						const persona = {
							id: globalThis.crypto.randomUUID(),
							name: `人设 ${suffix}`,
							content: ""
						};
						patch("personas", [...personas, persona]);
						setSelectedPersonaId(persona.id);
					}
				}, "新建人设"), selectedPersona === void 0 ? (0, react.createElement)("p", { className: configClass("imqb-cfg-hint") }, "还没有人设。新建一个后即可编辑。") : null, selectedPersona === void 0 ? null : (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Button, {
					variant: "ghost",
					size: "sm",
					type: "button",
					disabled: busy,
					onClick: () => {
						const nextPersonas = personas.filter((persona) => persona.id !== selectedPersona.id);
						patch("personas", nextPersonas);
						if (form.directPersonaId === selectedPersona.id) patch("directPersonaId", "");
						if (form.groupPersonaId === selectedPersona.id) patch("groupPersonaId", "");
						setSelectedPersonaId(nextPersonas[0]?.id ?? "");
					}
				}, "删除人设"))), invalidPersonaNames ? (0, react.createElement)("p", {
					className: configClass("imqb-cfg-root-error"),
					role: "alert"
				}, "人设名称不能为空且不能重复。") : null, selectedPersona === void 0 ? null : (0, react.createElement)(TextRow, {
					label: "人设名称",
					value: selectedPersona.name,
					maxLength: 80,
					onChange: (value) => updateSelectedPersona({ name: value })
				}), selectedPersona === void 0 ? null : (0, react.createElement)(TextRow, {
					label: "人设内容",
					value: selectedPersona.content,
					multiline: true,
					maxLength: 2e4,
					last: true,
					help: "Markdown 格式，最多 20,000 个字符。",
					onChange: (value) => updateSelectedPersona({ content: value })
				}));
			}
			if (activeTab === "relationship") tabContent.push((0, react.createElement)("div", { className: configClass("imqb-cfg-group-title") }, "个人关系资料"), (0, react.createElement)("p", { className: configClass("imqb-cfg-hint") }, "仅支持 QQ 私聊。在私聊中使用 /bot-profile 查看、添加或清除自己的资料和互动状态。每个人只能管理自己的记录。"), (0, react.createElement)(SettingRow, {
				label: "个人资料命令",
				help: "所有资料按当前私聊用户身份隔离保存。"
			}, (0, react.createElement)("div", { className: configClass("imqb-cfg-command-list") }, (0, react.createElement)("code", null, "/bot-profile"), (0, react.createElement)("code", null, "/bot-profile set 名称=内容"), (0, react.createElement)("code", null, "/bot-profile status 状态"), (0, react.createElement)("code", null, "/bot-profile clear"))), (0, react.createElement)("p", { className: configClass("imqb-cfg-hint") }, "群聊消息不会通过 /bot-profile 管理个人资料；群聊公共记忆由「群聊」设置中的群记忆功能处理。"), (0, react.createElement)("div", { className: configClass("imqb-cfg-group-title") }, "关系提案与表达风格"), (0, react.createElement)("p", { className: configClass("imqb-cfg-hint") }, "仅限私聊。主动开启后，机器人才能提出关系资料或表达风格候选；候选需要你审核接受，才会写入并用于之后的私聊回复。"), (0, react.createElement)(SettingRow, {
				label: "关系提案命令",
				help: "查看候选后可接受、拒绝、修订或撤销已接受的变更。"
			}, (0, react.createElement)("div", { className: configClass("imqb-cfg-command-list") }, (0, react.createElement)("code", null, "/bot-profile proposals on"), (0, react.createElement)("code", null, "/bot-profile proposals list"), (0, react.createElement)("code", null, "/bot-profile proposals accept ID"))), (0, react.createElement)("p", { className: configClass("imqb-cfg-hint") }, "提案列表会给出 ID 和操作用法，也可使用 reject ID 拒绝、revise ID=内容 修订；已接受的变更可使用 revoke ID 撤销。proposals off 会暂停提案。"), (0, react.createElement)(SettingRow, {
				label: "表达风格学习",
				help: "只记录有限的回复形式偏好，例如简洁、正式或使用列表。关闭会暂停新提案，/bot-profile style clear 会清除已接受的风格。"
			}, (0, react.createElement)("div", { className: configClass("imqb-cfg-command-list") }, (0, react.createElement)("code", null, "/bot-profile style on"), (0, react.createElement)("code", null, "/bot-profile style list"), (0, react.createElement)("code", null, "/bot-profile style clear"))), (0, react.createElement)("p", { className: configClass("imqb-cfg-hint") }, "已通过私聊接入校验的用户可以使用 /bot-profile 管理自己的记录。其他斜杠命令仍受命令白名单设置控制。"));
			if (activeTab === "voice") tabContent.push((0, react.createElement)(ToggleRow, {
				label: "启用语音工具",
				checked: voice.enabled,
				onChange: (value) => updateVoice({ enabled: value })
			}), (0, react.createElement)("div", { className: configClass("imqb-cfg-group-title") }, "语音合成 TTS"), (0, react.createElement)(SelectRow, {
				label: "合成供应商",
				value: voice.ttsProvider ?? "custom",
				open: openSelectMenu === "合成供应商",
				onToggle: () => setOpenSelectMenu(openSelectMenu === "合成供应商" ? null : "合成供应商"),
				onClose: () => setOpenSelectMenu(null),
				options: voiceProviderOptions(voice.ttsProvider ?? "custom"),
				onChange: (value) => {
					if (value !== "custom" && !isBuiltinVoiceProvider(value)) return;
					const preset = value === "custom" ? {
						ttsProtocol: "openai",
						ttsBaseUrl: "",
						ttsModel: "",
						ttsVoice: "",
						ttsFormat: "mp3"
					} : ttsPresets[value];
					updateVoice({
						...preset,
						ttsProvider: value,
						ttsApiKey: void 0,
						ttsApiKeyConfigured: false
					});
				}
			}), (0, react.createElement)(TextRow, {
				label: "服务地址",
				value: voice.ttsBaseUrl,
				placeholder: "https://…",
				onChange: (value) => updateVoice({
					ttsBaseUrl: value,
					ttsApiKey: void 0,
					ttsApiKeyConfigured: false
				})
			}), (0, react.createElement)(TextRow, {
				label: "服务密钥",
				value: voice.ttsApiKey ?? "",
				placeholder: voice.ttsApiKeyConfigured ? "已配置，留空保持不变" : "填写此服务的 API Key",
				help: voice.ttsProvider === "aliyun-token-plan" ? "使用 Token Plan 专属 API Key（sk-sp- 开头）。" : void 0,
				secret: true,
				onChange: (value) => updateVoice({ ttsApiKey: value })
			}), (voice.ttsProvider ?? "custom") !== "custom" ? null : (0, react.createElement)(SelectRow, {
				label: "协议",
				value: voice.ttsProtocol,
				open: openSelectMenu === "协议",
				onToggle: () => setOpenSelectMenu(openSelectMenu === "协议" ? null : "协议"),
				onClose: () => setOpenSelectMenu(null),
				options: [
					{
						value: "gptsovits",
						label: "GPT-SoVITS"
					},
					{
						value: "openai",
						label: "OpenAI 兼容"
					},
					{
						value: "fish-audio",
						label: "Fish Audio"
					},
					{
						value: "volcengine",
						label: "豆包语音"
					}
				],
				onChange: (value) => updateVoice({ ttsProtocol: value })
			}), (0, react.createElement)(TextRow, {
				label: voice.ttsProtocol === "volcengine" ? "TTS 资源 ID" : "模型",
				value: voice.ttsModel,
				onChange: (value) => updateVoice({ ttsModel: value })
			}), (0, react.createElement)(TextRow, {
				label: "音色",
				placeholder: voice.ttsProtocol === "fish-audio" ? "可选，Fish Audio 的 reference_id" : void 0,
				value: voice.ttsVoice,
				onChange: (value) => updateVoice({ ttsVoice: value })
			}), (0, react.createElement)(TextRow, {
				label: "音频格式",
				value: voice.ttsFormat,
				onChange: (value) => updateVoice({ ttsFormat: value })
			}), (0, react.createElement)("div", { className: configClass("imqb-cfg-group-title") }, "语音转写 ASR"), (0, react.createElement)(SelectRow, {
				label: "识别供应商",
				value: voice.asrProvider ?? "custom",
				open: openSelectMenu === "识别供应商",
				onToggle: () => setOpenSelectMenu(openSelectMenu === "识别供应商" ? null : "识别供应商"),
				onClose: () => setOpenSelectMenu(null),
				options: voiceProviderOptions(voice.asrProvider ?? "custom"),
				onChange: (value) => {
					if (value !== "custom" && !isBuiltinVoiceProvider(value)) return;
					const preset = value === "custom" ? {
						asrBaseUrl: "",
						asrModel: ""
					} : asrPresets[value];
					updateVoice({
						...preset,
						asrProvider: value,
						asrApiKey: void 0,
						asrApiKeyConfigured: false
					});
				}
			}), (0, react.createElement)(TextRow, {
				label: "服务地址",
				value: voice.asrBaseUrl,
				placeholder: "https://…",
				onChange: (value) => updateVoice({
					asrBaseUrl: value,
					asrApiKey: void 0,
					asrApiKeyConfigured: false
				})
			}), (0, react.createElement)(TextRow, {
				label: "服务密钥",
				value: voice.asrApiKey ?? "",
				placeholder: voice.asrApiKeyConfigured ? "已配置，留空保持不变" : "填写此服务的 API Key",
				secret: true,
				onChange: (value) => updateVoice({ asrApiKey: value })
			}), (0, react.createElement)(TextRow, {
				label: voice.asrProvider === "volcengine" || voice.asrProvider === "volc-plan" ? "ASR 资源 ID" : "模型",
				value: voice.asrModel,
				help: voice.asrProvider === "volc-plan" ? "使用套餐专属密钥。转写支持 16 kHz、16 位单声道 PCM WAV。" : voice.asrProvider === "aliyun-token-plan" ? "使用 sk-sp- 开头的套餐密钥。每段音频最长 5 分钟。" : void 0,
				onChange: (value) => updateVoice({ asrModel: value })
			}), (0, react.createElement)(ToggleRow, {
				label: "合成后自动发送语音",
				checked: voice.autoSend,
				onChange: (value) => updateVoice({ autoSend: value })
			}), (0, react.createElement)(NumberRow, {
				label: "请求超时",
				value: Math.round(voice.timeoutMs / 1e3),
				minimum: 3,
				maximum: 600,
				suffix: "秒",
				onChange: (value) => updateVoice({ timeoutMs: value * 1e3 })
			}));
			if (activeTab === "drawing") tabContent.push((0, react.createElement)(ToggleRow, {
				label: "启用绘画工具",
				checked: drawing.enabled,
				onChange: (value) => updateDrawing({ enabled: value })
			}), (0, react.createElement)(SelectRow, {
				label: "绘画供应商",
				value: drawingProvider,
				open: openSelectMenu === "绘画供应商",
				onToggle: () => setOpenSelectMenu(openSelectMenu === "绘画供应商" ? null : "绘画供应商"),
				onClose: () => setOpenSelectMenu(null),
				options: [
					{
						value: "pipi",
						label: "皮皮智绘"
					},
					{
						value: "volc-plan",
						label: "火山方舟 Agent Plan"
					},
					{
						value: "custom",
						label: "自定义端点"
					}
				],
				onChange: (provider) => updateDrawing({
					...provider === "custom" ? {
						baseUrl: "",
						model: "",
						size: "1024x1024",
						protocol: "auto"
					} : drawingPresets[provider],
					apiKey: void 0,
					apiKeyConfigured: false
				})
			}), drawingProvider === "custom" && (0, react.createElement)(TextRow, {
				label: "接口地址",
				value: drawing.baseUrl,
				placeholder: "https://…/v1",
				onChange: (value) => updateDrawing({
					baseUrl: value,
					apiKey: void 0,
					apiKeyConfigured: false
				})
			}), (0, react.createElement)(TextRow, {
				label: "API 密钥",
				value: drawing.apiKey ?? "",
				placeholder: drawing.apiKeyConfigured ? "已配置，留空保持不变" : "填写所选绘画供应商的 API Key",
				secret: true,
				onChange: (value) => updateDrawing({ apiKey: value })
			}), (0, react.createElement)(TextRow, {
				label: "模型",
				value: drawing.model,
				help: drawingProvider === "pipi" ? "image-1 使用 GPT，image-2 使用 Grok。" : void 0,
				onChange: (value) => updateDrawing({ model: value })
			}), (0, react.createElement)(TextRow, {
				label: "默认图片尺寸",
				value: drawing.size,
				placeholder: "1024x1024",
				onChange: (value) => updateDrawing({ size: value })
			}), drawingProvider === "custom" && (0, react.createElement)(SelectRow, {
				label: "生成协议",
				value: drawing.protocol,
				open: openSelectMenu === "生成协议",
				onToggle: () => setOpenSelectMenu(openSelectMenu === "生成协议" ? null : "生成协议"),
				onClose: () => setOpenSelectMenu(null),
				options: [
					{
						value: "auto",
						label: "自动尝试"
					},
					{
						value: "images",
						label: "Images API"
					},
					{
						value: "chat",
						label: "Chat Completions"
					}
				],
				onChange: (value) => updateDrawing({ protocol: value })
			}), (0, react.createElement)(NumberRow, {
				label: "请求超时",
				value: Math.round(drawing.timeoutMs / 1e3),
				minimum: 3,
				maximum: 600,
				suffix: "秒",
				onChange: (value) => updateDrawing({ timeoutMs: value * 1e3 })
			}), (0, react.createElement)("div", { className: configClass("imqb-cfg-group-title") }, "表情包"), (0, react.createElement)(ToggleRow, {
				label: "启用表情包",
				checked: meme.enabled,
				onChange: (value) => patch("meme", { enabled: value })
			}), (0, react.createElement)("div", { className: configClass("imqb-cfg-group-title") }, "角色提示词"), (0, react.createElement)(TextRow, {
				label: "角色外观设定",
				value: drawing.characterPrompt,
				multiline: true,
				onChange: (value) => updateDrawing({ characterPrompt: value })
			}), (0, react.createElement)(TextRow, {
				label: "自动触发角色设定的关键词",
				value: drawing.characterKeywords.join("\n"),
				multiline: true,
				help: "每行一个关键词。绘图提示词命中任一关键词时会自动附加角色设定。",
				onChange: (value) => updateDrawing({ characterKeywords: value.split("\n") })
			}));
			return layout((0, react.createElement)("form", {
				id: formId,
				className: configClass("imqb-cfg-form"),
				onSubmit: submit,
				"aria-busy": busy
			}, loadFeedback, (0, react.createElement)("fieldset", {
				className: configClass("imqb-cfg-fields"),
				disabled: busy
			}, ...tabContent)), (0, react.createElement)("div", { className: configClass("imqb-cfg-footer") }, (0, react.createElement)("p", {
				className: configClass("imqb-cfg-note", result?.kind === "failed" && "imqb-cfg-note--error", result !== null && result.kind !== "failed" && "imqb-cfg-note--ok"),
				role: result?.kind === "failed" ? "alert" : "status",
				"aria-live": "polite"
			}, message), (0, react.createElement)("div", { className: configClass("imqb-cfg-footer-actions") }, pendingConfirmation.current !== null || result?.kind === "failed" ? (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Button, {
				variant: "ghost",
				size: "sm",
				disabled: busy || loading,
				onClick: retry
			}, loading ? "刷新中…" : "刷新配置") : null, (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Button, {
				variant: "ghost",
				size: "sm",
				disabled: busy || !hasChanges,
				onClick: () => {
					replaceDraft({
						baseline,
						form: baseline
					});
					setResult(null);
					setDraftNotice(null);
				}
			}, "撤销修改"), (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Button, {
				variant: "primary",
				size: "sm",
				type: "submit",
				form: formId,
				disabled: busy || !hasChanges || invalidNewExtraRoot || invalidPersonaNames
			}, busy ? "保存中…" : "保存"))));
		}
		//#endregion
		//#region src/client/views.ts
		/**
		* 视图层 —— 全部展示位共用的组合视图与图标。
		*
		* 组合根（QQBotView / QQBotPage / BindPanelBody）经 store 订阅状态；
		* 其余组件保持纯 props + 回调（可脱离宿主/网络测试）。席位 adapter
		* （seats.ts）只回答「挂在哪、用哪个视图」，内容演进只改本文件。
		*/
		/**
		* 设置栏目与主面板的完整视图：绑定面板 + 配置面板，共享同一 store 轮询。
		* 配置面板按绑定相位刷新（bound 态才拉取命令清单等 bound-only 数据）。
		*/
		function QQBotView() {
			const { state } = useBindState();
			const appId = state?.phase === "bound" ? state.appId : null;
			return (0, react.createElement)(ConfigPanel, {
				key: appId === null ? "unbound" : `bound:${appId}`,
				appId,
				bindPhase: state?.phase,
				bindingPanel: (0, react.createElement)(BindPanelBody)
			});
		}
		/** 主面板页面：完整视图包一层滚动留白容器（plugins.detail.actions 的跳转目标） */
		function QQBotPage() {
			return (0, react.createElement)("div", { className: bindClass("imqb-pluginPage") }, (0, react.createElement)("div", { className: bindClass("imqb-pluginPageContent") }, (0, react.createElement)(QQBotView)));
		}
		/** 左侧栏入口图标（宿主传入 size：展开 18 / 收起 16；currentColor 跟随侧栏配色与选中态） */
		function QqBotSidebarIcon({ size = 16 }) {
			return (0, react.createElement)("svg", {
				width: size,
				height: size,
				viewBox: "0 0 24 24",
				fill: "none",
				"aria-hidden": true
			}, (0, react.createElement)("path", {
				d: QQ_BOT_LOGO_PATH,
				fill: "currentColor"
			}));
		}
		/** 侧栏 Start 页引导图标（currentColor 跟随宿主容器配色，明暗主题自适应） */
		function BindGuideIcon() {
			return (0, react.createElement)("svg", {
				width: 24,
				height: 24,
				viewBox: "0 0 24 24",
				fill: "none",
				"aria-hidden": true
			}, (0, react.createElement)("path", {
				d: "M9.50039 11.1504C9.96983 11.1504 10.3504 11.5309 10.3504 12.0004V14.0004C10.3504 14.4698 9.96983 14.8504 9.50039 14.8504C9.03095 14.8504 8.65039 14.4698 8.65039 14.0004V12.0004C8.65039 11.5309 9.03095 11.1504 9.50039 11.1504Z",
				fill: "currentColor"
			}), (0, react.createElement)("path", {
				d: "M14.5004 11.1504C14.9698 11.1504 15.3504 11.5309 15.3504 12.0004V14.0004C15.3504 14.4698 14.9698 14.8504 14.5004 14.8504C14.0309 14.8504 13.6504 14.4698 13.6504 14.0004V12.0004C13.6504 11.5309 14.0309 11.1504 14.5004 11.1504Z",
				fill: "currentColor"
			}), (0, react.createElement)("path", {
				fillRule: "evenodd",
				clipRule: "evenodd",
				d: "M12.8504 5.3109C13.5299 4.99138 14.0004 4.30063 14.0004 3.5C14.0004 2.39543 13.1049 1.5 12.0004 1.5C10.8958 1.5 10.0004 2.39543 10.0004 3.5C10.0004 4.30065 10.4708 4.99141 11.1504 5.31092V6.18851C6.38487 6.61795 2.65039 10.6231 2.65039 15.5004V17.0004C2.65039 19.679 4.82181 21.8504 7.50039 21.8504H16.5004C19.179 21.8504 21.3504 19.679 21.3504 17.0004V15.5004C21.3504 10.6231 17.6159 6.61795 12.8504 6.18851V5.3109ZM12.0004 7.85039C7.77541 7.85039 4.35039 11.2754 4.35039 15.5004V17.0004C4.35039 18.7401 5.76069 20.1504 7.50039 20.1504H16.5004C18.2401 20.1504 19.6504 18.7401 19.6504 17.0004V15.5004C19.6504 11.2754 16.2254 7.85039 12.0004 7.85039Z",
				fill: "currentColor"
			}));
		}
		/** 插件详情「设置」按钮：仅在本包的 bundle / 组件行详情页渲染，其他插件不显示。
		*  样式走宿主统一 Button 原语（与详情页自身的更新/卸载按钮同规格）。 */
		function OpenQqBotAction({ subject, packageName, onOpen }) {
			if (subject?.kind !== "bundle" && subject?.kind !== "row") return null;
			if (subject.pkg?.name !== packageName) return null;
			if (subject.kind === "row" && subject.row?.moduleName !== packageName) return null;
			return (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Button, {
				variant: "outline",
				size: "sm",
				onClick: onOpen
			}, "设置");
		}
		//#endregion
		//#region src/client/seats.ts
		/** 侧栏 Tab 类型（ui-sidebar-right 契约的局部投影） */
		const TAB_KIND = "qqbot-bind";
		/** 席位注册 key（Tab 类型 id，席位按其分发；只需全局唯一，与包名解耦） */
		const TAB_ID = "im-qqbot/bind";
		/** 本插件包名（插件详情页按其匹配来源包，只在对应详情页渲染操作按钮） */
		const PACKAGE_NAME = "dsh-qqbot-suite-plus";
		/** 主面板 id（layout.selectPanel 导航目标；keyed main 席位按其分发） */
		const IM_MAIN_PANEL_ID = "im-qqbot";
		/**
		* 装配全部席位。幂等性由调用方保证（apply 每次调用恰好一次）。
		*
		* @param ctx - 插件上下文（slots / sidebarRightTabs 已由 inject 声明在场）
		* @param dispose - 席位清理链（layout 子 fiber 自清理，不入链）
		*/
		function wireSeats(ctx, dispose) {
			const { slots } = ctx;
			const { sidebarRightTabs: tabs } = ctx;
			dispose.add(slots.inject("settings.section", () => slots.register({
				name: "settings.section",
				id: "qqbot",
				order: 7,
				label: "DSH QQ Bot Suite"
			}, QQBotView)));
			dispose.add(trySeat(() => slots.inject("settings.section.icon", () => slots.register({
				name: "settings.section.icon",
				id: "qqbot"
			}, QqBotSidebarIcon))));
			dispose.add(tabs.register({
				id: TAB_ID,
				kind: TAB_KIND,
				title: () => "QQ 机器人绑定",
				guide: [{
					id: "bind",
					order: 90,
					title: () => "QQ 机器人绑定",
					description: () => "扫码或手动填写，绑定 QQ 机器人",
					icon: BindGuideIcon
				}]
			}));
			dispose.add(slots.inject("sidebar.right.pane.tab", () => slots.register({
				name: "sidebar.right.pane.tab",
				key: TAB_ID
			}, BindPanelBody)));
			ctx.inject(["layout"], (pageCtx) => {
				const pageSlots = pageCtx.slots;
				const layout = hostLayout(pageCtx);
				const stopMain = pageSlots.inject("main", () => pageSlots.register({
					name: "main",
					key: IM_MAIN_PANEL_ID
				}, QQBotPage));
				const stopActions = pageSlots.inject("plugins.detail.actions", () => pageSlots.register({
					name: "plugins.detail.actions",
					id: "im-qqbot-open",
					order: 20,
					inject: () => ({
						packageName: PACKAGE_NAME,
						onOpen: () => layout.selectPanel(IM_MAIN_PANEL_ID)
					})
				}, OpenQqBotAction));
				const stopSidebar = pageSlots.inject("sidebar.panellist", () => pageSlots.register({
					name: "sidebar.panellist",
					id: IM_MAIN_PANEL_ID,
					order: 10,
					label: "DSH QQ Bot Suite"
				}, QqBotSidebarIcon));
				return () => {
					stopActions();
					stopSidebar();
					stopMain();
				};
			});
		}
		//#endregion
		//#region src/client/index.ts
		const name = "dsh-qqbot-suite-client";
		const inject = [
			"slots",
			"sidebarRightTabs",
			"connection"
		];
		function apply(ctx) {
			setClientConnection(ctx.connection);
			const dispose = chain();
			ctx.effect(() => {
				const retainStyles = installBindPanelStyles();
				wireSeats(ctx, dispose);
				return () => {
					retainStyles();
					dispose.run();
				};
			}, "im-qqbot-client.seats");
		}
		//#endregion
		exports.apply = apply;
		exports.inject = inject;
		exports.name = name;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map