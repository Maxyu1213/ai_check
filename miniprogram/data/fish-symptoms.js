module.exports = {
  external: [
    {
      category: '体色异常',
      symptoms: [
        { id: 'F001', name: '体色发黑', desc: '整体体色变暗发黑' },
        { id: 'F002', name: '体色发红', desc: '整体或局部发红' },
        { id: 'F003', name: '体色发白', desc: '整体体色发白' },
        { id: 'F004', name: '体色褪色', desc: '体色变淡' }
      ]
    },
    {
      category: '体表',
      symptoms: [
        { id: 'F101', name: '体表黏液增多', desc: '体表黏液异常增多' },
        { id: 'F102', name: '体表溃疡', desc: '体表出现溃疡面' },
        { id: 'F103', name: '体表出血', desc: '体表有出血点' },
        { id: 'F104', name: '体表水霉', desc: '体表有水霉附着' },
        { id: 'F105', name: '体表点状白点', desc: '体表有白点虫' },
        { id: 'F106', name: '体表寄生虫可见', desc: '肉眼可见寄生虫' }
      ]
    },
    {
      category: '鳃部',
      symptoms: [
        { id: 'F201', name: '鳃丝发白', desc: '鳃丝颜色变白' },
        { id: 'F202', name: '鳃丝发黑', desc: '鳃丝颜色变黑' },
        { id: 'F203', name: '鳃丝肿胀', desc: '鳃丝肿胀' },
        { id: 'F204', name: '鳃丝糜烂', desc: '鳃丝糜烂破损' },
        { id: 'F205', name: '鳃部黏液增多', desc: '鳃部黏液异常增多' }
      ]
    },
    {
      category: '眼部',
      symptoms: [
        { id: 'F301', name: '眼球突出', desc: '眼球凸出' },
        { id: 'F302', name: '眼球浑浊', desc: '眼球变浑浊' },
        { id: 'F303', name: '眼眶充血', desc: '眼眶周围充血' }
      ]
    },
    {
      category: '鳍部',
      symptoms: [
        { id: 'F401', name: '鳍条破损', desc: '鳍条破损' },
        { id: 'F402', name: '鳍条充血', desc: '鳍条充血发红' },
        { id: 'F403', name: '鳍条发白', desc: '鳍条发白' },
        { id: 'F404', name: '翻肚', desc: '腹部朝上' }
      ]
    },
    {
      category: '腹部',
      symptoms: [
        { id: 'F501', name: '腹部膨大', desc: '腹部异常膨大' },
        { id: 'F502', name: '腹部凹陷', desc: '腹部凹陷' },
        { id: 'F503', name: '腹部充血', desc: '腹部充血发红' }
      ]
    },
    {
      category: '行为',
      symptoms: [
        { id: 'F601', name: '浮头', desc: '浮在水面呼吸' },
        { id: 'F602', name: '趴边', desc: '趴在池塘边缘' },
        { id: 'F603', name: '狂游', desc: '异常快速游动' },
        { id: 'F604', name: '旋转', desc: '旋转游动' },
        { id: 'F605', name: '打转', desc: '原地打转' },
        { id: 'F606', name: '呆滞', desc: '反应迟钝' },
        { id: 'F607', name: '食欲不振', desc: '摄食减少' },
        { id: 'F608', name: '停食', desc: '停止摄食' }
      ]
    }
  ],
  internal: [
    {
      category: '肝脏',
      symptoms: [
        { id: 'FI101', name: '肝脏发白', desc: '肝脏颜色变白' },
        { id: 'FI102', name: '肝脏出血', desc: '肝脏有出血点' },
        { id: 'FI103', name: '肝脏坏死', desc: '肝脏组织坏死' },
        { id: 'FI104', name: '肝脏肿大', desc: '肝脏体积增大' }
      ]
    },
    {
      category: '肾脏',
      symptoms: [
        { id: 'FI201', name: '肾脏发白', desc: '肾脏颜色变白' },
        { id: 'FI202', name: '肾脏出血', desc: '肾脏有出血点' }
      ]
    },
    {
      category: '脾脏',
      symptoms: [
        { id: 'FI301', name: '脾脏肿大', desc: '脾脏体积增大' },
        { id: 'FI302', name: '脾脏出血', desc: '脾脏有出血点' }
      ]
    },
    {
      category: '肠道',
      symptoms: [
        { id: 'FI401', name: '肠道充血', desc: '肠道血管充血' },
        { id: 'FI402', name: '肠道发炎', desc: '肠道炎症反应' },
        { id: 'FI403', name: '肠道有寄生虫', desc: '肠道可见寄生虫' }
      ]
    },
    {
      category: '胆囊',
      symptoms: [
        { id: 'FI501', name: '胆囊肿大', desc: '胆囊体积增大' },
        { id: 'FI502', name: '胆囊变色', desc: '胆囊颜色异常' }
      ]
    },
    {
      category: '腹腔',
      symptoms: [
        { id: 'FI601', name: '腹水', desc: '腹腔积液' },
        { id: 'FI602', name: '腹腔积血', desc: '腹腔积血' },
        { id: 'FI603', name: '腹腔有寄生虫', desc: '腹腔可见寄生虫' }
      ]
    }
  ]
}
