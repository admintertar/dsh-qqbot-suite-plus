import { newCommand, compactCommand, unarchiveCommand } from "./session.js";
import { modelCommand } from "./model.js";
import { presetCommand } from "./preset.js";
import { statusCommand } from "./status.js";
import { helpCommand } from "./help.js";
import { pingCommand, versionCommand, stopCommand, meCommand } from "./misc.js";
import { profileCommand } from "./profile.js";
/**
 * 构建标准命令列表
 */
export function buildCommandList(deps) {
    const commands = [
        // 通用能力（底层 agent）
        newCommand(deps),
        unarchiveCommand(deps),
        compactCommand(deps),
        modelCommand(deps),
        presetCommand(deps),
        stopCommand(deps),
        // QQBot 特有
        pingCommand(),
        versionCommand(deps),
        meCommand(deps),
        profileCommand(deps),
        statusCommand(deps),
    ];
    // help 需要访问完整列表（含自身），通过闭包惰性引用
    commands.push(helpCommand(deps, () => commands));
    for (const command of commands) {
        const original = command.handler;
        command.handler = ctx => {
            const service = deps.manager.accountAccess;
            const error = service
                ? command.selfService
                    ? service.selfServiceCommandAccessError(ctx.message.senderId)
                    : service.commandAccessError(ctx.message.senderId)
                : '斜杠命令服务尚未就绪。';
            return error ? Promise.resolve(error) : original(ctx);
        };
    }
    return commands;
}
export function describeCommands(deps) {
    const mode = deps.manager.accountAccess?.currentAccess().commandMode ?? deps.config.access.commandMode ?? 'allowlist';
    return buildCommandList(deps).map((command) => {
        const names = Array.isArray(command.name) ? command.name : [command.name];
        const scope = mode === 'disabled' || !['open', 'allowlist'].includes(mode)
            ? 'disabled'
            : command.scope === 'c2c' || command.scope === 'group'
                ? command.scope
                : mode === 'open' || command.selfService ? 'all' : 'owner';
        return {
            name: names[0] ?? '',
            aliases: names.slice(1),
            description: command.description ?? '',
            category: command.category,
            scope,
            ...(command.hidden === true ? { hidden: true } : {}),
        };
    }).filter((descriptor) => descriptor.name !== '');
}
//# sourceMappingURL=index.js.map