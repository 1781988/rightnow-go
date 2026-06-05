CREATE TABLE base_merchant_info (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '商家ID',
    merchant_name VARCHAR(255) NOT NULL COMMENT '商家名称',
    merchant_type VARCHAR(64) COMMENT '商家类型',
    category_level1 VARCHAR(64) COMMENT '一级分类',
    category_level2 VARCHAR(64) COMMENT '二级分类',
    avg_price DECIMAL(10,2) COMMENT '人均消费',
    score DECIMAL(3,2) COMMENT '综合评分',
    opening_hours VARCHAR(255) COMMENT '营业时间',
    phone VARCHAR(64) COMMENT '联系电话',
    booking_available TINYINT DEFAULT 0 COMMENT '是否可预订',
    queue_available TINYINT DEFAULT 0 COMMENT '是否支持排队取号',
    status VARCHAR(32) DEFAULT 'normal' COMMENT '营业状态',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE base_poi_info (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT 'POI ID',
    merchant_id BIGINT COMMENT '关联商家ID',
    poi_name VARCHAR(255) NOT NULL COMMENT 'POI名称',
    address VARCHAR(255) COMMENT '详细地址',
    city VARCHAR(64) COMMENT '城市',
    district VARCHAR(64) COMMENT '区县',
    longitude DECIMAL(10,6) COMMENT '经度',
    latitude DECIMAL(10,6) COMMENT '纬度',
    geo_hash VARCHAR(64) COMMENT '地理编码',
    nearby_landmark VARCHAR(255) COMMENT '附近地标',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE base_ugc_ai_extract (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '标签ID',
    merchant_id BIGINT COMMENT '商家ID',
    poi_id BIGINT COMMENT 'POI ID',
    raw_text TEXT COMMENT '原始UGC文本',
    sentiment_score DECIMAL(4,3) COMMENT '情感分数',
    extracted_tags JSON COMMENT 'AI抽取标签',
    time_sensitive_tags JSON COMMENT '时效性标签',
    scene_tags JSON COMMENT '场景标签',
    negative_tags JSON COMMENT '负面标签',
    confidence DECIMAL(4,3) COMMENT '标签置信度',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE app_poi_for_route (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '路线规划POI ID',
    merchant_id BIGINT COMMENT '商家ID',
    poi_id BIGINT COMMENT 'POI ID',
    name VARCHAR(255) COMMENT '名称',
    address VARCHAR(255) COMMENT '地址',
    city VARCHAR(64) COMMENT '城市',
    district VARCHAR(64) COMMENT '区县',
    longitude DECIMAL(10,6) COMMENT '经度',
    latitude DECIMAL(10,6) COMMENT '纬度',
    category_level1 VARCHAR(64) COMMENT '一级分类',
    category_level2 VARCHAR(64) COMMENT '二级分类',
    avg_price DECIMAL(10,2) COMMENT '人均消费',
    score DECIMAL(3,2) COMMENT '评分',
    opening_hours VARCHAR(255) COMMENT '营业时间',
    estimated_stay_minutes INT COMMENT '建议停留时长',
    queue_minutes INT COMMENT '当前排队时长',
    booking_available TINYINT COMMENT '是否可预订',
    realtime_status VARCHAR(32) COMMENT '实时状态',
    ai_tags JSON COMMENT 'AI标签',
    scene_tags JSON COMMENT '场景标签',
    negative_tags JSON COMMENT '负向标签',
    recommendation_score DECIMAL(5,2) COMMENT '推荐分',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE user_preference_profile (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT,
    preferred_categories JSON,
    preferred_scene_tags JSON,
    preferred_price_range JSON,
    disliked_tags JSON,
    preferred_pace VARCHAR(32),
    preferred_transport VARCHAR(32),
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
