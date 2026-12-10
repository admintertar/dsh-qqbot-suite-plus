/** A proposal may cite only text from an actual user-originated private message. */
export function hasPrivateUserEvidence(record, evidence) {
    const quote = evidence.trim();
    if (!quote)
        return false;
    const events = record.agent.session.snapshotEvents();
    return events.some(event => {
        if (event.type !== 'user/message' || event.data?.source?.kind !== 'user')
            return false;
        const content = (event.data.content ?? [])
            .filter(block => block.type === 'text' && typeof block.text === 'string')
            .map(block => block.text)
            .join('\n');
        return content.includes(quote);
    });
}
//# sourceMappingURL=evidence.js.map