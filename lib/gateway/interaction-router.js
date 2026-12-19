import { decodeButtonData } from "../features/button-utils.js";
export const INTERACTION_TYPE = {
    BUTTON: 11,
    MENU: 12,
};
/** Message button and C2C menu callbacks can serve as passive reply event_ids. */
export function isReplyableInteraction(event) {
    const type = event.type ?? event.data?.type;
    return type === INTERACTION_TYPE.BUTTON || type === INTERACTION_TYPE.MENU;
}
/** Handle only event kinds that QQ requires clients to acknowledge. */
export async function handleInteractionEvent(event, deps) {
    const type = event.type ?? event.data?.type;
    if (!isReplyableInteraction(event))
        return;
    const kind = type === INTERACTION_TYPE.BUTTON ? 'button' : 'menu';
    try {
        // QQ's callback endpoint accepts code 0 for the interaction itself.
        // Business matching is independent, so stale or unknown buttons still stop loading.
        await deps.ack(event.id, 0);
    }
    catch (error) {
        deps.logger.warn(`im-qqbot: interaction ack failed id=${event.id} kind=${kind}: ${formatError(error)}`);
    }
    if (type === INTERACTION_TYPE.MENU) {
        deps.logger.info(`im-qqbot: menu interaction received (not handled) feature=${event.data?.resolved?.feature_id ?? ''}`);
        return;
    }
    const raw = event.data?.resolved?.button_data;
    const button = raw ? decodeButtonData(raw) : undefined;
    if (!button)
        return;
    try {
        if (button.t === 'question')
            deps.target.questionChannel?.handleInteraction(event);
        else
            deps.target.approvalChannel?.handleInteraction(event);
    }
    catch (error) {
        deps.logger.error(`im-qqbot: interaction handler failed id=${event.id}: ${formatError(error)}`);
    }
}
function formatError(error) {
    return error instanceof Error ? (error.stack ?? error.message) : String(error);
}
//# sourceMappingURL=interaction-router.js.map