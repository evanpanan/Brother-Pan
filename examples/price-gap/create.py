#!/usr/bin/env python3
"""Build an offline 8.8-second silent timing rehearsal with the production workflow."""
import argparse
from pathlib import Path
import shutil
import sys

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[1] / 'scripts'))
import direct
from new_episode import create


def build(out, orientation='landscape'):
    out = create(out, topic='零佣金还亏钱？', orientation=orientation)
    wide = orientation == 'landscape'
    timeline = direct.read(out/'src/episode.json')
    if wide:
        # This rehearsal uses an offset apparatus. Keep its own masthead with the question.
        profile = direct.read(out/'brand.json')
        profile['cover_header']['center_x'] = 440
        direct.save(out/'brand.json', profile)
        timeline['coverLines'] = ['零佣金', '还亏钱？']
    if timeline['fps'] != 30:
        raise ValueError('This rehearsal uses 30 fps')
    # Integer cents, one instant round trip, sufficient depth and no fees.
    buy, sell, shares = 10020, 9980, 100
    gap = (buy-sell)*shares
    assert gap == 4000
    timeline['example'] = dict(buy=buy, sell=sell, shares=shares)
    script = []
    turns = {}

    def turn(sid, kind, speaker, frames, pages, hit, cue, **beat):
        line = '，'.join(txt for _, txt in pages)+'。'
        row = dict(sceneId=sid, kind=kind, speaker=speaker, text=line)
        start = sum(s['frames'] for s in timeline['scenes'])
        caps = [dict(startMs=f*1000/30, endMs=z*1000/30, text=txt)
                for (f, txt), (z, _) in zip(pages, pages[1:]+[(frames-1, '')])]
        script.append(row)
        timeline['scenes'].append(dict(**row, start=start, frames=frames, caps=caps))
        turns[sid] = [dict(at=0, hit=hit, cue=cue, tool='SVG / Remotion 分层遮挡与机械动作', **beat)]

    turn('buy', 'hook', 'F', 90, [(3, '假设买入100股'), (28, '每股100.20美元')], 28, '100.20',
         goal='零佣金买入也要按卖方报价付款',
         stage='机械成交机的进钞口，一叠钞票尚未被接收',
         action='进钞轮卷入钞票，手柄压下锁住单价，出票口送出股票凭条',
         result='单价锁定在100.20美元，下方凭条显示100股',
         camera='左侧问句，右侧中近景，进钞轮从左卷入钞票，凭条向下弹出' if wide else '正面低角度，中近景，镀铬手柄在右，左进下出',
         light='麦黄色斜射光勾出珐琅红机壳与金属转轴',
         bridge='跟着凭条的双排孔切进另一条轨道',
         boxes=dict(title=[110, 310, 770, 620], subject=[830, 175, 1818, 628],
                    ticket=[1130, 641, 1620, 850]) if wide else
               dict(title=[161, 555, 919, 703], subject=[90, 728, 920, 1120],
                    ticket=[284, 1136, 755, 1306]))
    turn('sell', 'reverse', 'M', 78, [(0, '立刻卖出'), (26, '每股卖99.80美元')], 26, '99.80',
         goal='立刻卖给另一边的买家，就得按买方报价成交',
         stage='从上方看到一对送料辊，刚才的凭条进入反向交易口',
         action='滚轮吞下同一张凭条，买方出价落定，现金从右侧扇形展开',
         result='100股换回9980美元',
         camera='横向轨道贯穿画面，沿送料方向从左侧报价读到右侧回款' if wide else '俯视近景，沿中轴从左至右交接票与钱',
         light='蓝色机台衬出乳白凭条与浅绿纸钞',
         bridge='最后一张纸钞停稳后转到结算纸卷',
         boxes=dict(quote=[180, 70, 890, 220], subject=[305, 237, 1620, 844],
                    proceeds=[1080, 70, 1730, 220]) if wide else
               dict(quote=[130, 338, 910, 480], subject=[90, 505, 920, 900],
                    proceeds=[160, 922, 910, 1044]))
    turn('gap', 'settle', 'F', 96,
         [(0, '一股差40美分'), (35, '100股就差40美元'), (68, '这就是买卖价差')], 49, '40美元',
         goal='把每股差价核到整笔支出与收入的差额',
         stage='结算纸卷从压纸夹后展开，买卖金额尚未对账',
         action='先看到付款，纸卷展开印出收款，压印头落下再抬起，切刀沿纸边裁断',
         result='两笔相差40美元，零佣金下仍有买卖价差',
         camera='俯拍整张双联收据，左侧并列对账，右侧盖出价差' if wide else '极近俯拍，竖向读纸，结论独占印章位置',
         light='纸白与蓝黑油墨保留对比，红印只强调已确认的亏损',
         bridge='纸边分离，差额留在收据上，收束开场问题',
         boxes=dict(subject=[235, 270, 950, 595], math=[1030, 260, 1690, 382],
                    stamp=[1030, 410, 1690, 690], tear=[145, 744, 1775, 840]) if wide else
               dict(subject=[145, 321, 905, 595], math=[173, 619, 888, 722],
                    stamp=[215, 748, 852, 969], tear=[130, 985, 918, 1050]))

    direct.save(out/'script.json', script)
    direct.save(out/'src/episode.json', timeline)
    direct.save(out/'src/scene-kinds.json', [row['kind'] for row in script])
    shutil.copy2(HERE/'Opening.tsx', out/'src/Opening.tsx')
    direct.init(out)
    plan = direct.read(out/'direction.json')
    plan['audience'] = dict(reward='解决问题', first_beat='sell/1')
    plan.update(silentReason='离线无声校准样片，按示意字幕帧排练，不替代实录对词或正式交付', turns=turns, brief=dict(
        promise='零佣金的即时往返为何还有买卖价差？',
        evidence='假设两侧报价和深度足够，买入100股每股100.20美元，随即卖出每股99.80美元，忽略税费。机械设备为示意。',
        alternative='舍弃先讲价差定义的开场，让买入凭条先出现，再看卖出换回多少钱',
        signature='同一张100股凭条被另一侧滚轮吃掉，最后核出40美元差额',
        look='复古机械出票机的珐琅、滚花铜轮与纸张，按资金方向换观察角度',
        comparison='独立离线示例无账号近期成片，参照库内一拆二排练，改用票据换现金与热敏纸压印'))
    direct.save(out/'direction.json', plan)
    direct.write_plan(out)
    return out


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--out', type=Path, required=True)
    cli.add_argument('--orientation', choices=('landscape', 'portrait'), default='landscape')
    args = cli.parse_args()
    print(build(args.out, args.orientation))
