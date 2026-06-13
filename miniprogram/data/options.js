module.exports = {
  farmingMode: [
    { value: 'utang', label: '土塘' },
    { value: 'xp', label: '小棚' },
    { value: 'gwct', label: '高位池' },
    { value: 'gch', label: '工厂化' },
    { value: 'wg', label: '网箱' },
    { value: 'dxgzz', label: '稻虾共作' }
  ],

  area: [
    { value: '0-50', label: '0-50亩' },
    { value: '50-100', label: '50-100亩' },
    { value: '100-300', label: '100-300亩' },
    { value: '300-500', label: '300-500亩' },
    { value: '500-1000', label: '500-1000亩' },
    { value: '>1000', label: '>1000亩' }
  ],

  stage: [
    { value: '0-30', label: '0-30天' },
    { value: '30-60', label: '30-60天' },
    { value: '60-90', label: '60-90天' },
    { value: '90-120', label: '90-120天' },
    { value: '120-180', label: '120-180天' },
    { value: '>180', label: '180天以上' }
  ],

  density: [
    { value: 'low', label: '低密度' },
    { value: 'medium', label: '中密度' },
    { value: 'high', label: '高密度' },
    { value: 'ultra', label: '超高密度' }
  ],

  ph: [
    { value: '<6.0', label: '<6.0' },
    { value: '6.0-6.5', label: '6.0-6.5' },
    { value: '6.5-7.0', label: '6.5-7.0' },
    { value: '7.0-7.5', label: '7.0-7.5' },
    { value: '7.5-8.0', label: '7.5-8.0' },
    { value: '8.0-8.5', label: '8.0-8.5' },
    { value: '>8.5', label: '>8.5' }
  ],

  dissolvedOxygen: [
    { value: '<2', label: '<2mg/L' },
    { value: '2-4', label: '2-4mg/L' },
    { value: '4-6', label: '4-6mg/L' },
    { value: '6-8', label: '6-8mg/L' },
    { value: '>8', label: '>8mg/L' }
  ],

  deathTrend: [
    { value: 'slow_increase', label: '缓慢增加' },
    { value: 'fast_increase', label: '快速增加' },
    { value: 'stable', label: '保持稳定' },
    { value: 'decrease', label: '逐渐减少' }
  ],

  dailyMortality: [
    { value: '<0.1%', label: '<0.1%' },
    { value: '0.1-0.5%', label: '0.1-0.5%' },
    { value: '0.5-1%', label: '0.5-1%' },
    { value: '1-3%', label: '1-3%' },
    { value: '3-5%', label: '3-5%' },
    { value: '>5%', label: '>5%' }
  ],

  cumulativeMortality: [
    { value: '<5%', label: '<5%' },
    { value: '5-10%', label: '5-10%' },
    { value: '10-20%', label: '10-20%' },
    { value: '20-30%', label: '20-30%' },
    { value: '30-50%', label: '30-50%' },
    { value: '>50%', label: '>50%' }
  ],

  outbreakCycle: [
    { value: '<2', label: '两天以内' },
    { value: '3-5', label: '三至五天' },
    { value: '5-10', label: '五至十天' },
    { value: '>10', label: '十天以上' }
  ],

  medication: [
    { value: 'antibiotic', label: '抗生素类' },
    { value: 'disinfectant', label: '消毒剂类' },
    { value: 'pesticide', label: '杀虫剂类' },
    { value: 'probiotic', label: '益生菌类' },
    { value: 'herbal', label: '中草药类' },
    { value: 'other', label: '其他' }
  ],

  testItems: [
    { value: 'EHP', label: 'EHP（虾肠胞虫）' },
    { value: 'WSSV', label: 'WSSV（白斑综合征病毒）' },
    { value: 'DIV1', label: 'DIV1（虹彩病毒）' },
    { value: 'HLV', label: 'HLV（高致病性弧菌）' },
    { value: 'hijun', label: '弧菌' },
    { value: 'other', label: '其他' }
  ],

  severity: [
    { value: 'high', label: '高风险', class: 'tag-red' },
    { value: 'medium', label: '中风险', class: 'tag-yellow' },
    { value: 'low', label: '低风险', class: 'tag-green' }
  ],

  consultStatus: [
    { value: 'all', label: '全部' },
    { value: 'pending', label: '待诊断' },
    { value: 'analyzing', label: '分析中' },
    { value: 'completed', label: '已完成' },
    { value: 'stored', label: '已入库' }
  ]
}
