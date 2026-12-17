"""Check the declared Microsoft cast and the rendered dry track, not vocal similarity."""
import hashlib

CAST = {
    'M': ('male', 'zh-CN-YunjianNeural'),
    'F': ('female', 'zh-CN-XiaoxiaoNeural'),
}


def voice_choice(row, config):
    speaker = row.get('speaker')
    if speaker not in CAST:
        raise ValueError('配音角色必须是 M 或 F')
    slot, expected = CAST[speaker]
    voices = config.get('voices', {})
    choice = voices.get(slot, {})
    if (voices.get('allow_fallback', False) is not False
            or choice.get('provider') != 'edge-tts' or choice.get('id') != expected):
        raise ValueError(f'{speaker} 仅允许微软 {expected}，不可替配，请恢复栏目声线')
    if row.get('audioFile'):
        raise ValueError('禁止用 audioFile 替配。保留 recordings/ 原件并使用指定微软声线')
    return 'edge-tts', choice


def track_hash(path):
    h = hashlib.sha256()
    with path.open('rb') as source:
        for block in iter(lambda: source.read(1024 * 1024), b''):
            h.update(block)
    return h.hexdigest()


def voice_errors(project, config, episode):
    """Silent rehearsals do not have narration. Require provenance for every voiced turn."""
    if not episode.get('audio'):
        return []
    errors = []
    for i, row in enumerate(episode['scenes'], 1):
        try:
            provider, choice = voice_choice(row, config)
        except ValueError as exc:
            errors.append(f'第 {i} 轮 {exc}')
            continue
        if row.get('voiceProvider') != provider or row.get('voiceId') != choice['id']:
            errors.append(f"第 {i} 轮缺少或不符合微软声线记录 {choice['id']}，请核查原声")
    root = (project / 'public').resolve()
    track = (root / episode['audio']).resolve()
    if (not track.is_relative_to(root) or not track.is_file() or not track.stat().st_size
            or episode.get('narrationSha256') != track_hash(track)):
        errors.append('配音干声文件缺失、来源未记录或内容已替换，请从指定微软声线重新生成')
    return errors

